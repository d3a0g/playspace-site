// Edge stays offline in both modes. Only --public reads static files over HTTPS.
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, realpath, rm } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium, request } from 'playwright-core'
import { tsImport } from 'tsx/esm/api'
import { build } from 'vite'
import { checkSite } from './check.mjs'

const root = process.cwd()
const site = new URL('https://d3a0g.github.io/playspace-site/')
const deployed = process.argv.includes('--public')
const configured = deployed || process.argv.includes('--configured')
const value = configured ? process.env.VITE_ANALYTICS_ORIGIN : 'https://203.0.113.42:443'
assert.match(value || '', /^https:\/\/\d{1,3}(?:\.\d{1,3}){3}(?::443)?\/?$/, 'Expected an HTTPS IPv4 origin')
const collector = new URL(value).origin
const endpoint = collector + '/api/v1/web'
const {latest} = JSON.parse(await readFile(join(root, 'src/releases.json'), 'utf8'))
if (process.env.PLAYSPACE_EXPECTED_VERSION)
  assert.equal(latest.version, process.env.PLAYSPACE_EXPECTED_VERSION)
assert.ok(latest.setup?.sha256 && latest.zip?.sha256 && latest.checksums?.url)
const parent = resolve('test-results')
let browser, scratch, staticPages
async function localPages() {
  await mkdir(parent, { recursive: true })
  assert.equal(await realpath(parent), parent)
  scratch = await mkdtemp(join(parent, 'ipv4-'))
  const dist = join(scratch, 'dist')
  process.env.SITE_URL = site.href
  process.env.VITE_ANALYTICS_ORIGIN = value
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
  return (route, path) => {
    const file = path.slice(site.pathname.length) + (path.endsWith('/') ? 'index.html' : '')
    assert.ok(files.has(file), 'Missing static file ' + file)
    return route.fulfill({ path: join(dist, file) })
  }
}

async function publicPages() {
  // Use a separate GET-only client. Never forward browser cookies, query strings,
  // referrers, POST bodies, installer requests or redirects to the network.
  staticPages = await request.newContext({ maxRedirects: 0, timeout: 15000 })
  const cache = new Map()
  return async (route, path) => {
    const href = site.origin + path
    if (!cache.has(href)) cache.set(href, staticPages.get(href))
    const response = await cache.get(href)
    assert.equal(response.status(), 200, href + ' returned HTTP ' + response.status())
    return route.fulfill({ response })
  }
}

try {
  const serve = await (deployed ? publicPages() : localPages())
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
    if (req.method() === 'GET' && url.origin === site.origin && url.pathname.startsWith(site.pathname)) {
      try { return await serve(route, url.pathname) }
      catch (err) {
        errors.push(err.message)
        return route.abort()
      }
    }
    if (url.href === endpoint && ['OPTIONS', 'POST'].includes(req.method())) {
      if (req.method() === 'POST') calls.push({ headers: await req.allHeaders(), event: req.postDataJSON() })
      return route.fulfill({ status: 204, headers: {
        'Access-Control-Allow-Origin': site.origin,
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      } })
    }
    if (req.method() === 'GET' && [latest.setup.url, latest.zip.url].includes(url.href)) {
      downloads.push(url.pathname)
      return route.fulfill({ status: 204 })
    }
    errors.push('Unexpected request ' + req.method() + ' ' + url.origin + url.pathname)
    return route.abort()
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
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
    const policy = 'https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/2.4.1/PRIVACY_POLICY_' +
      (prefix ? 'EN' : 'RU') + '.md'
    for (const path of ['', 'download/', 'updates/']) {
      await visit(prefix + path)
      assert.equal(await page.locator('.bottom a[href="' + policy + '"]').count(), 1)
      assert.equal(await page.locator('#site-privacy a[href="' + policy + '"]').count(), 1)
      assert.equal(await page.locator('#site-privacy a[href="https://t.me/PlaySpaceSupport_bot"]').count(), 1)
      if (!path) {
        assert.equal(await page.locator('.intro [data-download="setup"]').getAttribute('href'), latest.setup.url)
        const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
        assert.equal(schema.softwareVersion, latest.version)
        assert.equal(schema.downloadUrl, latest.setup.url)
        continue
      }
      const zone = path === 'download/' ? page.locator('.ps-sub-actions') : page.locator('[id="v' + latest.version + '"]')
      for (const type of ['setup', 'zip'])
        assert.equal(await zone.locator('[data-download="' + type + '"]').getAttribute('href'), latest[type].url)
      if (path === 'download/') {
        assert.equal(await page.locator('a[href="' + latest.checksums.url + '"]').count(), 1)
        const hashes = await page.locator('.ps-sub-hash samp').allTextContents()
        assert.deepEqual(hashes, [latest.setup.sha256, latest.zip.sha256].map(hash => 'SHA-256 · ' + hash))
      } else {
        assert.equal(await zone.locator('p').textContent(), latest.summary[prefix ? 'en' : 'ru'])
      }
    }
  }
  console.log('PASS localized policy, support, latest release', latest.version, 'Setup, ZIP and published SHA-256 values')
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
  assert.deepEqual(downloads, [latest.setup.url, latest.setup.url, latest.zip.url].map(url => new URL(url).pathname))
  await wait(150)
  assert.equal(calls.length, 3)
  assert.deepEqual(errors, [])
  console.log('PASS canonical', endpoint, 'only after consent, no credentials or referrer, withdrawal and ZIP work')
} finally {
  if (browser) await browser.close()
  if (staticPages) await staticPages.dispose()
  if (scratch) {
    assert.equal(dirname(scratch), parent)
    assert.equal(await realpath(scratch), scratch)
    await rm(scratch, { recursive: true, force: true, maxRetries: 4 })
  }
}
