import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'

const here = join(dirname(fileURLToPath(import.meta.url)), '..', 'test-results')
const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/playspace-site/')
if (!base.pathname.endsWith('/')) base.pathname += '/'
if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password)
  throw Error('Pass HTTP(S) base URL without credentials')
const dir = join(here, 'reports', 'smoke-' + new Date().toISOString().replaceAll(/[:.]/g, '-'))
const temp = join(here, 'tmp')
mkdirSync(dir, { recursive: true })
mkdirSync(temp, { recursive: true })
const widths = [320, 360, 375, 390, 412, 480, 600, 768, 820, 960, 1024, 1280, 1366, 1440, 1920, 2560, 3840]
const vp = (w) => ({
  width: w,
  height: w < 600 ? 800 : w < 1024 ? 1024 : Math.max(800, Math.round((w * 9) / 16)),
})
const log = {
  base: base.href,
  started: new Date(),
  widths,
  pages: [],
  tests: [],
  exceptions: [],
  unexpected: [],
  warnings: [],
}
const save = () => writeFileSync(join(dir, 'smoke.json'), JSON.stringify(log, null, 2))
const browser = await chromium.launch({
  headless: true,
  channel: process.env.BROWSER_CHANNEL || 'msedge',
  args: ['--disable-background-networking', '--mute-audio'],
  env: { ...process.env, TMP: temp, TEMP: temp, TMPDIR: temp },
})
log.edge = browser.version()
const address = (language, leaf = '') => new URL((language === 'ru' ? '' : 'en/') + leaf, base).href
const languageName = (p) =>
  p
    .locator('html')
    .getAttribute('lang')
    .then((s) => s?.split('-')[0])
const media = (r) => r.resourceType() === 'media' || /\.(?:mp4|webm|mov|m3u8)(?:[?#]|$)/i.test(r.url())
async function visit(mode = 'desktop') {
  const mobile = mode === 'mobile'
  const context = await browser.newContext({
    viewport: vp(mobile ? 390 : 1440),
    acceptDownloads: false,
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const p = await context.newPage()
  const streams = []
  p.setDefaultTimeout(15000)
  p.setDefaultNavigationTimeout(30000)
  await context.route('**/*', (route) => {
    const url = route.request().url()
    if (new URL(url).pathname === '/api/v1/web') {
      log.unexpected.push({ page: p.url(), reason: 'unexpected analytics request blocked' })
      return route.abort()
    }
    if (/\.(?:exe|msi|zip)(?:$|[?#])/i.test(url)) {
      log.unexpected.push({ page: p.url(), reason: 'download attempt blocked', url })
      return route.abort()
    }
    return route.continue()
  })
  p.on('pageerror', (err) => log.exceptions.push({ url: p.url(), error: err.message }))
  p.on('console', (msg) => {
    if (msg.type() === 'error') log.exceptions.push({ url: p.url(), console: msg.text().slice(0, 480) })
  })
  p.on('response', (resp) => {
    if (resp.status() >= 400)
      log.unexpected.push({ status: resp.status(), resource: resp.url(), page: p.url() })
  })
  p.on('request', (req) => {
    if (media(req)) streams.push(req.url())
  })
  p.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText
    if (reason !== 'net::ERR_ABORTED') log.unexpected.push({ page: p.url(), url: req.url(), reason })
  })
  return { p, streams, close: () => context.close() }
}
async function test(name, p, task) {
  const item = { name, ok: false }
  log.tests.push(item)
  try {
    item.result = await task()
    item.ok = true
    console.log('PASS', name)
  } catch (e) {
    item.error = String(e.stack || e).slice(0, 1200)
    item.url = p.url()
    const file = String(log.tests.length) + '-error.png'
    try {
      await p.screenshot({ path: join(dir, file), timeout: 2500 })
      item.screenshot = file
    } catch {}
    console.error('FAIL', name, item.error.slice(0, 280))
    await p.keyboard.press('Escape').catch(() => {})
  }
  save()
}
async function loaded(p, url, language, reload = false) {
  const resp = await (reload ? p.reload() : p.goto(url))
  assert.equal(resp?.status(), 200, url)
  assert.equal(p.url(), url)
  assert.equal(await languageName(p), language)
  assert.equal(await p.locator('h1').count(), 1)
  await p.locator('h1').waitFor({ state: 'visible' })
  await p.evaluate(() => document.fonts.ready)
  // Exercise navigation without a consent prompt covering links, never opt into tracking.
  const decline = p.locator('#privacy-reject')
  if (await decline.isVisible()) await decline.click()
  return { status: resp.status(), title: await p.title(), h1: await p.locator('h1').innerText() }
}
async function layout(p, width) {
  await p.setViewportSize(vp(width))
  await p.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
  )
  return p.evaluate(() => {
    const doc = document.documentElement
    const textOut = []
    const clipped = []
    for (const el of document.querySelectorAll(
      'h1,h2,h3,p,a:not(.skip):not(.frame),summary,button,li,code,samp',
    )) {
      const r = el.getBoundingClientRect()
      if (
        !r.width ||
        !r.height ||
        el.closest('dialog:not([open])') ||
        getComputedStyle(el).visibility === 'hidden'
      )
        continue
      const label = el.localName + ' ' + el.textContent.trim().slice(0, 65)
      if (r.left < -2 || r.right > doc.clientWidth + 2)
        textOut.push([label, Math.round(r.left), Math.round(r.right)])
      if (
        el.clientWidth &&
        el.scrollWidth > el.clientWidth + 2 &&
        ['hidden', 'clip'].includes(getComputedStyle(el).overflowX)
      )
        clipped.push(label)
    }
    const action = document.querySelector('[data-setup]')?.getBoundingClientRect()
    return {
      width: innerWidth,
      client: doc.clientWidth,
      scroll: Math.max(doc.scrollWidth, document.body.scrollWidth),
      textOut,
      clipped,
      setupBottom: action?.bottom,
    }
  })
}
async function toggleMenu(p) {
  const button = p.locator('#menu-toggle')
  const nav = p.locator('#nav')
  await button.waitFor({ state: 'visible' })
  assert.equal(await button.getAttribute('aria-expanded'), 'false')
  assert.equal(await nav.isVisible(), false)
  await button.press('Enter')
  await nav.waitFor({ state: 'visible' })
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  await p.keyboard.press('Escape')
  await nav.waitFor({ state: 'hidden' })
  assert.equal(await button.getAttribute('aria-expanded'), 'false')
  assert.ok(await button.evaluate((b) => b === document.activeElement), 'menu focus on Escape')
  await button.click()
  await nav.waitFor({ state: 'visible' })
  const links = await nav
    .locator('a')
    .evaluateAll((nodes) => nodes.map((a) => [a.textContent.trim(), a.href]))
  assert.ok(links.length >= 2)
  await button.click()
  await nav.waitFor({ state: 'hidden' })
  return links
}
async function switchLanguage(p, other, leaf) {
  const link = p.locator('header a[hreflang="' + other + '"]').first()
  if (!(await link.isVisible()) && (await p.locator('#menu-toggle').isVisible()))
    await p.locator('#menu-toggle').click()
  assert.equal(await link.evaluate((a) => a.href), address(other, leaf))
  const current = new URL(p.url())
  const target = address(other, leaf) + current.search + current.hash
  await link.click()
  await p.waitForURL(target)
  assert.equal(await languageName(p), other)
  assert.equal(await p.evaluate(() => localStorage.getItem('playspace-site:lang')), other)
  return p.url()
}
async function routeChecks(lang, leaf) {
  const { p, close, streams } = await visit()
  const url = address(lang, leaf)
  const other = lang === 'ru' ? 'en' : 'ru'
  const rec = { url, layouts: [] }
  log.pages.push(rec)
  try {
    await test(url + ' direct + reload', p, async () => {
      rec.direct = await loaded(p, url, lang)
      rec.reload = await loaded(p, url, lang, true)
      assert.deepEqual(rec.reload, rec.direct)
    })
    if (leaf === 'download/')
      await test(url + ' expand checksums', p, async () => {
        const box = p.locator('details.ps-sub-hash')
        await box.locator('summary').press('Enter')
        await box.locator('code').first().waitFor({ state: 'visible' })
        const entries = await box.locator('samp').allInnerTexts()
        assert.equal(entries.length, 2)
        assert.ok(entries.every((line) => /[0-9a-f]{64}/i.test(line)))
        await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        return entries
      })
    await test(url + ' responsive', p, async () => {
      for (const width of widths) {
        const result = await layout(p, width)
        rec.layouts.push(result)
        if (result.textOut.length || result.clipped.length) log.warnings.push({ url, ...result })
      }
      const bad = rec.layouts.filter((x) => x.scroll > x.client + 1)
      assert.equal(bad.length, 0, JSON.stringify(bad).slice(0, 480))
      if (!leaf)
        assert.ok(
          rec.layouts.filter((x) => x.width <= 480).every((x) => x.setupBottom > 0 && x.setupBottom <= 800),
          'Setup button should fit in the mobile viewport',
        )
      return { measurements: rec.layouts.length }
    })
    await p.setViewportSize(vp(390))
    await test(url + ' menu Enter/Esc + click', p, () => toggleMenu(p))
    await p.setViewportSize(vp(1440))
    await test(url + ' switch language', p, () => switchLanguage(p, other, leaf))
    if (!leaf && lang === 'ru')
      await test(url + ' persist English preference', p, async () => {
        await p.goto(url)
        await p.waitForURL(address(other))
        assert.equal(await languageName(p), other)
      })
    await test(url + ' no premature video', p, () => assert.deepEqual(streams, []))
  } finally {
    await close()
  }
}
async function slides(p) {
  const buttons = p.locator('[data-slide]')
  const stage = p.locator('.stage a[data-zoom]')
  const count = await buttons.count()
  assert.ok(count >= 2)
  const images = []
  async function check(i) {
    const button = buttons.nth(i),
      prefix = await button.getAttribute('data-slide')
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    assert.equal(await stage.getAttribute('href'), prefix + '-2000.webp')
    await p.waitForFunction((prefix) => {
      const img = document.querySelector('.stage img[data-main]')
      return img?.complete && img.naturalWidth > 0 && img.currentSrc.includes(prefix + '-')
    }, prefix)
    return prefix
  }
  for (let i = 0; i < count; i++) {
    await buttons.nth(i).press('Enter')
    images.push(await check(i))
  }
  assert.equal(new Set(images).size, count)
  await p.locator('.slider [data-step="1"]').click()
  await check(0)
  await p.locator('.slider [data-step="-1"]').click()
  await check(count - 1)
  await stage.press('Enter')
  const viewer = p.locator('dialog#lightbox')
  await viewer.waitFor({ state: 'visible' })
  assert.equal(await viewer.locator('[data-step]:visible').count(), 0)
  assert.equal(await viewer.locator('img').getAttribute('src'), await stage.evaluate((a) => a.href))
  await viewer.locator('[data-close]').click()
  await viewer.waitFor({ state: 'hidden' })
  return images
}
async function sections(p, id, min) {
  const details = p.locator('#' + id + ' details')
  const count = await details.count()
  assert.ok(count >= min, id + ' has ' + count + ' sections')
  const labels = []
  for (let i = 0; i < count; i++) {
    const d = details.nth(i),
      s = d.locator('summary').first()
    const title = (await s.innerText()).trim()
    assert.ok(title)
    labels.push(title)
    if (!(await d.evaluate((n) => n.open))) {
      if (i % 2) await s.click()
      else await s.press('Enter')
    }
    await p.waitForFunction((n) => n.open, await d.elementHandle())
    assert.ok((await d.innerText()).trim().length > title.length, 'Missing ' + title + ' content')
    if (id === 'features') {
      const prefix = await d.getAttribute('data-feature')
      await p.waitForFunction(
        (prefix) =>
          document.querySelector('#features .preview .frame')?.getAttribute('href') === prefix + '-2000.webp',
        prefix,
      )
      assert.equal(await p.locator('#features details[open]').count(), 1)
      const thumb = p.locator('#features .frame:visible img').first()
      await thumb.scrollIntoViewIfNeeded()
      await p.waitForFunction(
        ({ n, prefix }) => n.complete && n.naturalWidth > 0 && n.currentSrc.includes(prefix + '-'),
        { n: await thumb.elementHandle(), prefix },
      )
    }
    if (id === 'faq') {
      await s.press('Space')
      assert.equal(await d.evaluate((n) => n.open), false)
    }
  }
  return labels
}
async function themes(p) {
  const buttons = p.locator('[data-theme-choice]')
  const img = p.locator('#themes img[data-main]').first()
  assert.equal(await buttons.count(), 6)
  const data = []
  for (let i = 0; i < 6; i++) {
    const button = buttons.nth(i)
    await button.scrollIntoViewIfNeeded()
    const previous = data.at(-1)?.src
    if (i % 2) await button.press('Enter')
    else await button.click()
    await p.waitForFunction((prev) => {
      const image = document.querySelector('#themes img[data-main]')
      return image?.complete && image.naturalWidth > 0 && image.currentSrc !== prev
    }, previous)
    const result = await img.evaluate((el) => ({
      src: el.currentSrc,
      alt: el.alt,
      width: el.naturalWidth,
      section: document.querySelector('#themes').getAttribute('data-active'),
    }))
    result.id = await button.getAttribute('data-theme-choice')
    assert.equal(result.section, result.id)
    assert.ok(result.src.includes((await button.getAttribute('data-image')) + '-'))
    result.sky = await button.getAttribute('data-sky')
    await p.waitForFunction((sky) => {
      const el = document.querySelector('#themes .landscape')
      return el.complete && el.naturalWidth > 0 && el.currentSrc.endsWith(sky)
    }, result.sky)
    assert.equal(await p.locator('[data-theme-choice][aria-pressed="true"]').count(), 1)
    result.label = await button.innerText()
    result.pressed = await button.evaluate(
      (n) => n.getAttribute('aria-pressed') ?? n.getAttribute('aria-selected'),
    )
    assert.equal(result.pressed, 'true', 'Current theme not indicated on ' + result.label)
    data.push(result)
  }
  assert.equal(new Set(data.map((d) => d.src)).size, 6, 'Theme image URLs should differ')
  assert.equal(new Set(data.map((d) => d.sky)).size, 6, 'Theme backgrounds should differ')
  return data
}
async function gallery(p) {
  const links = p.locator('#gallery a[data-zoom]')
  const count = await links.count()
  assert.ok(count >= 8)
  const modal = p.locator('dialog#lightbox')
  const img = modal.locator('img')
  const previews = []
  for (let i = 0; i < count; i++) {
    const link = links.nth(i)
    await link.scrollIntoViewIfNeeded()
    if (i % 2) await link.press('Enter')
    else await link.click()
    await modal.waitFor({ state: 'visible' })
    await img.waitFor({ state: 'visible' })
    await p.waitForFunction(() => {
      const image = document.querySelector('dialog#lightbox img')
      return image?.complete && image.naturalWidth > 0
    })
    const current = await img.evaluate((n) => ({ src: n.currentSrc, alt: n.alt, width: n.naturalWidth }))
    assert.equal(current.src, await link.evaluate((a) => a.href))
    assert.ok(current.alt)
    previews.push(current)
    if (i === 0 && count > 1) {
      await p.keyboard.press('ArrowRight')
      const next = await links.nth(1).evaluate((a) => a.href)
      const last = await links.last().evaluate((a) => a.href)
      const displayed = (src) =>
        p.waitForFunction((src) => document.querySelector('dialog#lightbox img').currentSrc === src, src)
      await displayed(next)
      await p.keyboard.press('ArrowLeft')
      await displayed(current.src)
      await modal.locator('[data-step="-1"]').click()
      await displayed(last)
      await modal.locator('[data-step="1"]').click()
      await displayed(current.src)
    }
    await p.keyboard.press('Escape')
    await modal.waitFor({ state: 'hidden' })
    assert.ok(await link.evaluate((a) => a === document.activeElement), 'focus should return to preview ' + i)
  }
  assert.equal(new Set(previews.map((d) => d.src)).size, count, 'Distinct zoom images')
  return previews
}
async function movie(p, streams) {
  const link = p.locator('a[data-trailer]').first()
  const modal = p.locator('dialog#cinema')
  await link.scrollIntoViewIfNeeded()
  await p.waitForTimeout(200)
  assert.deepEqual(streams, [], 'video requested before user gesture')
  await link.click()
  await modal.waitFor({ state: 'visible' })
  await p.waitForFunction(
    () => {
      const v = document.querySelector('dialog#cinema video')
      return v && !v.paused && v.readyState >= 2 && v.currentTime > 0.15 && v.videoWidth > 0
    },
    null,
    { timeout: 25000 },
  )
  const video = modal.locator('video')
  const result = await video.evaluate((v) => ({
    src: v.currentSrc,
    duration: v.duration,
    time: v.currentTime,
    width: v.videoWidth,
    height: v.videoHeight,
  }))
  assert.ok(streams.length > 0)
  assert.ok(result.duration > 0)
  await p.keyboard.press('Escape')
  await modal.waitFor({ state: 'hidden' })
  await p.waitForFunction(
    () =>
      !document.querySelector('#cinema video') ||
      (document.querySelector('#cinema video').paused &&
        !document.querySelector('#cinema video').hasAttribute('src')),
  )
  assert.ok(await link.evaluate((a) => a === document.activeElement), 'restore trailer focus')
  return result
}
async function interactions(lang, mode) {
  const { p, streams, close } = await visit(mode)
  const key = lang + ' ' + mode + ' '
  try {
    await loaded(p, address(lang), lang)
    for (const [name, fn] of [
      ['slides', () => slides(p)],
      ['features', () => sections(p, 'features', 7)],
      ['faq', () => sections(p, 'faq', 11)],
      ['themes', () => themes(p)],
      ['gallery', () => gallery(p)],
      ['movie', () => movie(p, streams)],
    ])
      await test(key + name, p, fn)
    if (mode === 'mobile') {
      await test(key + 'menu link', p, async () => {
        await p.locator('#menu-toggle').click()
        const anchor = p.locator('#nav a[href$="#gallery"]').first()
        const dest = await anchor.evaluate((n) => n.href)
        assert.equal(new URL(dest).origin, base.origin)
        await anchor.click()
        await p.waitForURL(dest)
        await p.locator('#nav').waitFor({ state: 'hidden' })
        const id = decodeURIComponent(new URL(dest).hash.slice(1))
        assert.ok(await p.evaluate((id) => !!document.getElementById(id), id))
        return dest
      })
      await test(key + 'language', p, () => switchLanguage(p, lang === 'ru' ? 'en' : 'ru', ''))
    }
  } finally {
    await close()
  }
}
try {
  console.log('Running', base.href, 'with', log.edge, 'reports', dir)
  for (const lang of ['ru', 'en'])
    for (const leaf of ['', 'download/', 'updates/']) await routeChecks(lang, leaf)
  for (const lang of ['ru', 'en']) for (const mode of ['desktop', 'mobile']) await interactions(lang, mode)
} catch (e) {
  log.exceptions.push({ fatal: e.stack })
  console.error(e.message)
} finally {
  await browser.close()
  log.finished = new Date()
  log.results = {
    passed: log.tests.filter((item) => item.ok).length,
    failed: log.tests.filter((item) => !item.ok).length,
    exceptions: log.exceptions.length,
    network: log.unexpected.length,
    warnings: log.warnings.length,
  }
  if (log.results.failed || log.exceptions.length || log.unexpected.length) process.exitCode = 1
  save()
  console.log('Results', log.results, dir)
}
