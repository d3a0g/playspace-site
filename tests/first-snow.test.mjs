import test from 'node:test'
import assert from 'node:assert/strict'
import { tsImport } from 'tsx/esm/api'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const { isNewYear, wallpaperUrl } = await tsImport('../src/site.ts', import.meta.url)
const { Home } = await tsImport('../src/Home.tsx', import.meta.url)
const { Footer } = await tsImport('../src/Shell.tsx', import.meta.url)

test('Daily builds enable festive decorations from December 1 through January 14 UTC', () => {
  for (const [iso, expected] of [
    ['2026-11-30T23:59:59Z', false],
    ['2026-12-01T00:00:00Z', true],
    ['2027-01-14T23:59:59Z', true],
    ['2027-01-15T00:00:00Z', false],
    ['2027-12-24T12:00:00Z', true],
  ]) assert.equal(isNewYear(new Date(iso)), expected, iso)
})

for (const lang of ['ru', 'en']) {
  test(lang + ' links to the Workshop and keeps wallpaper opt-in and offers the current screenshot tour', () => {
    const home = renderToStaticMarkup(createElement(Home, { lang }))
    const footer = renderToStaticMarkup(createElement(Footer, { lang, page: 'updates' }))
    assert.ok(footer.includes((lang === 'ru' ? '/' : '/en/') + '#wallpaper"'))
    assert.ok(home.includes('id="wallpaper"'))
    assert.ok(home.includes('href="' + wallpaperUrl + '"'))
    assert.ok(home.includes('first-snow/preview.mp4"'))
    assert.doesNotMatch(home, /data-trailer|\/film\/|youtube\.com|youtu\.be/)
    assert.equal((home.match(/data-tour=/g) || []).length, 1)
    assert.equal((home.match(/data-zoom="gallery"/g) || []).length, 8)
    assert.ok(home.includes('/stable-250/' + lang + '-library.webp'))
    assert.equal((home.match(/data-wallpaper-preview=/g) || []).length, 1)
    assert.doesNotMatch(home, /<(?:source|video|link)\b[^>]*\.mp4/)
    assert.doesNotMatch(home, /<(?:source|video|link|img|iframe)\b[^>]*steamcommunity\.com/)
  })
}
