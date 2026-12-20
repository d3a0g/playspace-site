// Static Pages build + browser with every request intercepted. No external traffic or production dist.
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, realpath, rm } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from 'playwright-core'
import { tsImport } from 'tsx/esm/api'
import { build } from 'vite'
import { checkSite } from './check.mjs'

const root = process.cwd()
const parent = resolve('test-results')
await mkdir(parent, { recursive: true })
assert.equal(await realpath(parent), parent)
const scratch = await mkdtemp(join(parent, 'ipv4-'))
const dist = join(scratch, 'dist')
const site = new URL('https://d3a0g.github.io/playspace-site/')
const collector = 'https://203.0.113.42'
const endpoint = collector + '/api/v1/web'
let browser
try {
  process.env.SITE_URL = site.href
  process.env.VITE_ANALYTICS_ORIGIN = collector + ':443'
  await build({ envFile: false, build: { outDir: dist }, logLevel: 'error' })
  process.chdir(scratch)
  try { await tsImport('./render.tsx', import.meta.url) }
  finally { process.chdir(root) }

  const files = new Map()
  for (const item of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!item.isFile()) continue
    const path = join(item.parentPath, item.name)
    const name = relative(dist, path).split(sep).join('/')
    files.set(name, /\.html$|^(robots\.txt|sitemap\.xml)$/.test(name) ? await readFile(path, 'utf8') : '')
  }
  const result = checkSite(files, site.href)
  assert.deepEqual(result.errors, [])
  console.log('PASS isolated HTTPS IPv4 build,', result.pages, 'static pages and', result.urls, 'URLs checked offline')

  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND', '--mute-audio'],
  })
  const context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', reducedMotion: 'reduce' })
  await context.addCookies([{ name: 'probe', value: 'NEVER_SEND', url: collector, secure: true, sameSite: 'None' }])
  const calls = [], downloads = [], errors = []
  await context.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin === site.origin && url.pathname.startsWith(site.pathname)) {
      const file = url.pathname.slice(site.pathname.length) + (url.pathname.endsWith('/') ? 'index.html' : '')
      if (files.has(file)) return route.fulfill({ path: join(dist, file) })
    }
    if (url.href === endpoint && req.method() === 'POST') {
      calls.push({ headers: await req.allHeaders(), event: req.postDataJSON() })
      return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': site.origin } })
    }
    if (url.origin === 'https://github.com' && /(?:Setup\.exe|win-x64\.zip)$/i.test(url.pathname)) {
      downloads.push(url.pathname)
      return route.fulfill({ status: 204 })
    }
    errors.push('Unexpected request ' + req.method() + ' ' + url.origin + url.pathname)
    return route.abort()
  })
  const page = await context.newPage()
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  const visit = async path => {
    const url = new URL(path, site).href
    const response = await page.goto(url)
    assert.equal(response.status(), 200)
    assert.equal(page.url(), url)
    assert.equal(await page.locator('h1:visible').count(), 1)
    assert.equal(await page.locator('vite-error-overlay').count(), 0)
    await page.locator('#privacy-open').waitFor()
  }
  const until = async predicate => {
    for (let i = 0; i < 80 && !predicate(); i++) await wait(50)
    assert.ok(predicate(), JSON.stringify(errors))
  }
  for (const prefix of ['', 'en/']) {
    for (const path of ['', 'download/', 'updates/']) await visit(prefix + path)
  }
  await visit('?utm_source=telegram&utm_campaign=site_launch&utm_content=PRIVATE')
  await page.locator('#privacy-reject').click()
  const setup = page.locator('.intro [data-download="setup"]')
  await setup.click()
  await until(() => downloads.length === 1)
  assert.deepEqual(calls, [])
  console.log('PASS all six RU/EN pages, zero analytics before consent, download after refusal')
  await page.locator('#privacy-open').click()
  await page.locator('#privacy-accept').click()
  await until(() => calls.length === 1)
  await setup.click()
  await until(() => calls.length === 3 && downloads.length === 2)
  assert.deepEqual(calls.map(c => c.event.event_type).sort(), ['download_click', 'installer_click', 'visit'])
  for (const { headers, event } of calls) {
    assert.equal(headers.origin, site.origin)
    for (const key of ['cookie', 'referer', 'authorization']) assert.equal(headers[key], undefined)
    assert.deepEqual(event, { event_type: event.event_type, source: 'telegram', campaign: 'launch' })
  }
  assert.ok(await page.evaluate(origin => Object.keys(localStorage).some(key => key.endsWith(':' + origin)), collector))
  await page.locator('#privacy-open').click()
  await page.locator('#privacy-reject').click()
  await visit('en/download/')
  await page.locator('.ps-sub-actions [data-download="zip"]').click()
  await until(() => downloads.length === 3)
  await wait(150)
  assert.equal(calls.length, 3)
  assert.deepEqual(errors, [])
  console.log('PASS canonical', endpoint, 'only after consent, no credentials or referrer, withdrawal and ZIP work')
} finally {
  if (browser) await browser.close()
  assert.equal(dirname(scratch), parent)
  assert.equal(await realpath(scratch), scratch)
  await rm(scratch, { recursive: true, force: true, maxRetries: 4 })
}
