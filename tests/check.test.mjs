import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSite } from '../scripts/check.mjs'

const project = 'https://d3a0g.github.io/playspace-site/'

function fixture(base = project) {
  const files = new Map([
    ['icon.svg', ''],
    ['img/small.webp', ''],
    ['img/large.webp', ''],
    ['app.js', ''],
    ['robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n'],
    ['404.html', '<meta name="robots" content="noindex"><a href="' + base + '">Home</a>'],
  ])
  const entries = []
  for (const route of ['', 'download/', 'updates/', 'community-plus/', 'community-plus/offer/', 'community-plus/privacy/', 'community-plus/terms/', 'community-plus/archive/', 'community-plus/archive/community-plus-npd-v1/', 'community-plus/history/']) {
    for (const lang of ['ru', 'en']) {
      const prefix = lang === 'ru' ? '' : 'en/'
      const url = base + prefix + route
      entries.push('<url><loc>' + url + '</loc></url>')
      files.set(prefix + route + 'index.html', `<!doctype html>
        <html lang="${lang}"><head>
          <title>PlaySpace ${lang} ${route}</title>
          <meta name="description" content="PlaySpace &amp; more ${lang} ${route}">
          <link rel="icon" href="${base}icon.svg">
          <link rel="canonical" href="${url}">
          <link rel="alternate" hrefLang="ru" href="${base}${route}">
          <link rel="alternate" hrefLang="en" href="${base}en/${route}">
          <meta property="og:url" content="${url}">
          <meta property="og:image" content="${base}img/large.webp">
          <meta property="og:title" content="PlaySpace">
          <meta property="og:description" content="Launcher">
          <meta name="twitter:card" content="summary_large_image">
          <script type="application/ld+json">{"@graph":[{"@type":"SoftwareApplication"}]}</script>
          <script src="${base}app.js"></script>
        </head><body>
          <h1 id="page">PlaySpace</h1>
          <a href="#page">Top</a><a href="${base}en/updates/?lang=en&amp;n=1#%70age">All updates</a>
          <a href="https://github.com/d3a0g/playspace-releases">Downloads</a>
          <img alt="" src="${base}img/small.webp" srcSet="${base}img/small.webp 1x, ${base}img/large.webp 2x">
          <!-- <a href="ignored"> --><script>const cached = '<img src="ignored">'</script>
        </body></html>`)
    }
  }
  files.set('sitemap.xml', '<urlset>' + entries.join('') + '</urlset>')
  return files
}

test('supports the GitHub project prefix, a custom domain and relative paths', () => {
  for (const base of [project, 'https://example.net/']) {
    const files = fixture(base)
    files.set('en/download/index.html', files.get('en/download/index.html') + '<a href="../../updates/#page">News</a>')
    const result = checkSite(files, base.slice(0, -1))
    assert.deepEqual(result.errors, [])
    assert.equal(result.pages, 21)
  }
})

test('reports broken cross-page anchors, duplicate ids and missing case-sensitive asset paths', () => {
  const files = fixture()
  files.set('index.html', files.get('index.html') + `
    <a id="page" href="en/updates/#missing">News</a><a href="/download/">Download</a>
    <source srcset="img/small.webp 1x, img/LARGE.webp 2x">
    <video poster="missing.jpg"></video><script src="broken.js"></script>`)
  const report = checkSite(files).errors.join('\n')
  for (const expected of ['duplicate id #page', 'Missing anchor', 'Outside site base', 'img/LARGE.webp', 'missing.jpg', 'broken.js']) {
    assert.ok(report.includes(expected), report)
  }
})

test('rejects unsafe protocols even with encoded attributes and accepts HTTPS external links offline', () => {
  const files = fixture()
  files.set('index.html', files.get('index.html') + `
    <a href="javascript&#58;alert(1)">A</a><a href="http://example.org">B</a>
    <img alt="" src="file:///C:/image.jpg"><a href="//example.org">C</a>
    <a href="https://offline.invalid/">D</a>`)
  assert.equal(checkSite(files).errors.length, 4)
})

test('requires every translation, sitemap entries and an indexable robots policy', () => {
  const files = fixture()
  files.delete('en/updates/index.html')
  files.delete('sitemap.xml')
  files.set('robots.txt', files.get('robots.txt') + 'Disallow: /\n')
  const report = checkSite(files).errors.join('\n')
  assert.match(report, /Missing page en\/updates/)
  assert.match(report, /Missing sitemap URL/)
  assert.match(report, /robots\.txt/)
})

test('checks canonical, language, social, structured metadata and indexing', () => {
  const files = fixture()
  files.set('index.html', files.get('index.html')
    .replace('lang="ru"', 'lang="en"').replace('rel="canonical"', 'rel="other"')
    .replace('hrefLang="en"', 'hrefLang="fr"').replace('twitter:card', 'card')
    .replace('SoftwareApplication', 'Organization').replace('alt=""', '')
    + '<meta name="robots" content="noindex">')
  files.set('404.html', '<p>Missing</p>')
  const report = checkSite(files).errors.join('\n')
  for (const expected of ['canonical', 'language', 'hreflang en', 'twitter:card', 'SoftwareApplication', 'Missing alt', 'marked noindex', '404 should have noindex']) {
    assert.ok(report.includes(expected), report)
  }
})
