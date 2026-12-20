// Run against our own build and local collector only. Do not fetch any actual files.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const enabled = process.argv.includes('--enabled')
const evidence = process.env.SITE_EVIDENCE
if (evidence) mkdirSync(evidence, { recursive: true })
const host = '127.0.0.1'
const local = 'http://127.0.0.1:49366'
const collector = 'http://127.0.0.1:49367'
const history = []
const faults = []
const files = []
let hold = false
let aborted = false
const receiver = createServer(async (req, res) => {
  const headers = {
    'Access-Control-Allow-Origin': local,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST',
  }
  if (req.method === 'OPTIONS') return res.writeHead(204, headers).end()
  let raw = ''
  for await (const chunk of req) raw += chunk
  history.push({ method: req.method, url: req.url, headers: req.headers, raw })
  if (hold) res.on('close', () => { aborted = true })
  else res.writeHead(204, headers).end()
})
let browser, server
const waitFor = async (test, label) => {
  const until = Date.now() + 15000
  while (!test() && Date.now() < until) await wait(50)
  assert.ok(test(), label)
}
const inspect = (offset, events, source = 'shorts', campaign = 'enter_your_space') => {
  const actual = history.slice(offset)
  assert.deepEqual(actual.map((r) => JSON.parse(r.raw).event_type).sort(), [...events].sort())
  for (const { raw, headers, method, url } of actual) {
    assert.equal(method, 'POST')
    assert.equal(url, '/api/v1/web')
    assert.equal(headers.cookie, undefined)
    assert.equal(headers.referer, undefined)
    assert.equal(headers.origin, local)
    assert.equal(headers.authorization, undefined)
    const event = JSON.parse(raw)
    assert.deepEqual(event, { event_type: event.event_type, source, campaign })
  }
}
try {
  receiver.listen(49367, host)
  await once(receiver, 'listening')
  server = await preview({ preview: { host, port: 49366, strictPort: true } })
  const root = local + server.config.base
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: ['--disable-background-networking', '--mute-audio'] })
  console.log('Edge', browser.version(), root, enabled ? 'test origin' : 'no origin')
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: false,
    reducedMotion: 'reduce', serviceWorkers: 'block' })
  await context.addCookies([{ name: 'probe', value: 'SHOULD_NEVER_LEAVE', url: local }])
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4936[67]\/)/, (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin === local || url.origin === collector) return route.continue()
    if (url.origin === 'https://github.com' && /(?:Setup\.exe|win-x64\.zip)$/i.test(url.pathname)) {
      files.push(url.pathname)
      return route.fulfill({ status: 204 })
    }
    faults.push('unexpected external request')
    return route.abort()
  })
  const p = await context.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror', (err) => faults.push(err.message))
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) faults.push(m.text()) })
  const shot = async (name) => {
    if (evidence) await p.screenshot({ path: join(evidence, 'site-' + name + '.png') })
  }
  const panel = p.locator('#site-privacy')
  const open = p.locator('#privacy-open')
  const allow = p.locator('#privacy-accept')
  const deny = p.locator('#privacy-reject')
  const testPage = async (url) => {
    assert.equal((await p.goto(url)).status(), 200)
    await p.evaluate(() => document.fonts.ready)
    assert.equal(p.url(), url)
    assert.match(await p.title(), /PlaySpace/)
    assert.equal(await p.locator('h1:visible').count(), 1)
    assert.equal(await p.locator('vite-error-overlay').count(), 0)
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const utm = '?utm_source=youtube&utm_medium=short_video&utm_campaign=enter_your_space&utm_content=DO_NOT_LOG'
  await testPage(root + utm)
  await wait(100)
  assert.equal(history.length, 0)
  assert.equal(await panel.isVisible(), enabled)
  assert.equal(await open.isVisible(), enabled)
  const setup = p.locator('.intro [data-download="setup"]')
  if (!enabled) {
    await setup.click()
    await waitFor(() => files.length === 1, 'direct link works with no collector')
    await testPage(root + 'en/download/')
    assert.equal(await panel.isVisible(), false)
    assert.equal(history.length, 0)
    assert.equal(await p.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length), 0)
    console.log('PASS default build no prompt, no consent or attribution records, zero events, download works')
  } else {
    await shot('consent-ru')
    for (const [width, height] of [[1440, 900], [1280, 800], [1024, 768], [390, 844]]) {
      await p.setViewportSize({ width, height })
      assert.equal(await setup.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      }), true, 'home download accessible at width ' + width)
    }
    await p.setViewportSize({ width: 1440, height: 900 })
    await p.keyboard.press('Escape')
    assert.equal(await panel.isVisible(), false)
    await setup.click()
    await waitFor(() => files.length === 1, 'download without choice')
    assert.equal(history.length, 0)
    await testPage(root + 'en/download/' + utm)
    await p.setViewportSize({ width: 390, height: 844 })
    await shot('consent-en-mobile')
    await panel.locator('summary').click()
    await shot('details-en-mobile')
    for (const [width, height] of [[320, 568], [390, 844], [820, 1024], [1440, 900]]) {
      await p.setViewportSize({ width, height })
      assert.ok(await panel.evaluate((n) => n.scrollWidth <= n.clientWidth && n.getBoundingClientRect().right <= innerWidth))
    }
    await deny.click()
    await p.reload()
    assert.equal(await panel.isVisible(), false)
    await p.locator('.ps-sub-actions [data-download="setup"]').click()
    await waitFor(() => files.length === 2, 'download after refusal')
    assert.equal(history.length, 0)
    assert.equal(await p.evaluate(() => sessionStorage.length), 0)
    await testPage(root + utm)
    await open.click()
    assert.equal(await deny.getAttribute('aria-pressed'), 'true')
    await allow.click()
    await waitFor(() => history.length === 1, 'one visit on consent')
    inspect(0, ['visit'])
    await p.reload()
    assert.equal(await panel.isVisible(), false)
    await setup.click()
    await waitFor(() => history.length >= 3, 'direct Setup click')
    inspect(1, ['download_click', 'installer_click'])
    await p.locator('header [data-download="page"]').click()
    await p.waitForURL(root + 'download/')
    await waitFor(() => history.length >= 4, 'internal choice')
    await p.locator('.ps-sub-actions [data-download="zip"]').click()
    await waitFor(() => history.length >= 5, 'ZIP click')
    inspect(3, ['download_click', 'download_click'])
    await p.locator('.ps-sub-actions [data-download="setup"]').click()
    await waitFor(() => history.length >= 7, 'package Setup click')
    inspect(5, ['download_click', 'installer_click'])
    assert.equal(await p.evaluate(() => sessionStorage.getItem(sessionStorage.key(0))), 'shorts|enter_your_space')
    assert.ok(files.some((f) => f.endsWith('.zip')))
    console.log('PASS dismissal, refusal, opt-in, language, reload, attribution, direct, internal, ZIP, Setup, payload and headers')
    await testPage(root + 'en/updates/?utm_source=telegram&utm_campaign=site_launch')
    await waitFor(() => history.length >= 8, 'new external entry')
    inspect(7, ['visit'], 'telegram', 'launch')
    const zip = p.locator('.ps-sub-packages [data-download="zip"]').first()
    hold = true
    await zip.click()
    await waitFor(() => history.length >= 9, 'held event')
    await open.click()
    assert.equal(await allow.getAttribute('aria-pressed'), 'true')
    await deny.click()
    await waitFor(() => aborted, 'in-flight request aborted on withdrawal')
    hold = false
    assert.equal(await p.evaluate(() => sessionStorage.length), 0)
    await testPage(root)
    await setup.click()
    await wait(200)
    inspect(8, ['download_click'], 'telegram', 'launch')
    console.log('PASS withdrawal while sending, storage purge, no collection after reload')
    await open.click()
    await allow.click()
    await waitFor(() => history.length >= 10, 'new choice')
    const other = await context.newPage()
    await other.goto(root + 'download/')
    await waitFor(() => history.length >= 11, 'second tab visit')
    await open.click()
    await deny.click()
    await other.waitForFunction(() => sessionStorage.length === 0)
    await other.locator('.ps-sub-actions [data-download="setup"]').click()
    await other.close()
    await wait(100)
    assert.equal(history.length, 11)
    console.log('PASS consent withdrawal propagates across tabs')
  }
  assert.deepEqual(faults, [])
  console.log('PASS page identity, visible heading, layout, console health, no overlay, no external traffic')
} finally {
  if (browser) await browser.close()
  if (server) await server.close()
  receiver.closeAllConnections()
  receiver.close()
}
