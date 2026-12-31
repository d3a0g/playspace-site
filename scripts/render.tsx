import { mkdirSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { Header, Footer, FAQ, Support } from '../src/Shell'
import { Home } from '../src/Home'
import { Download, Updates } from '../src/Secondary'
import { CommunityPlus } from '../src/CommunityPlus'
import { PlusLegal } from '../src/PlusLegal'
import { release, version } from '../src/legal'
import {
  site,
  festive,
  base,
  pathFor,
  absolute,
  meta,
  pages,
  languages,
  repo,
  fallback,
  type Lang,
  type Page,
} from '../src/site'
import feed, { webSetup } from '../src/feed'

const manifest = 'dist/.vite/manifest.json'
const bundle = JSON.parse(readFileSync(manifest, 'utf8'))['src/client.ts']
const styles = bundle.css.map((file: string) => <link key={file} rel="stylesheet" href={base + file} />)
const appIcon = <link rel="icon" type="image/png" sizes="32x32" href={base + 'logo-32.png'} />
function Document({ lang, page }: { lang: Lang; page: Page }) {
  const [title, description] = meta[lang][page]
  const canonical = absolute(pathFor(lang, page)),
    image = absolute(base + 'stable-250/share.jpg')
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PlaySpace',
    url: canonical,
    description,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Windows 10 1809+ x64, Windows 11 x64',
    inLanguage: ['ru', 'en'],
    screenshot: absolute(base + 'stable-250/' + lang + '-library.webp'),
    image: absolute(base + 'logo-512.png'),
    softwareVersion: feed.latest?.version,
    downloadUrl: webSetup?.url || fallback,
    releaseNotes: feed.latest?.url,
    isAccessibleForFree: true,
    sameAs: [repo, 'https://t.me/LauncherPlaySpace'],
    offers: { '@type': 'Offer', price: 0, priceCurrency: lang === 'ru' ? 'RUB' : 'USD' },
  }
  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        {page.startsWith('community-plus') && <>
          <meta name="playspace-terms-version" content={version} />
          <meta name="playspace-terms-status" content="approved" />
          <meta name="playspace-terms-effective" content={release.effective} />
          <meta name="playspace-sales" content="closed" />
        </>}
        <meta name="theme-color" content="#090910" />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        {appIcon}
        <link rel="apple-touch-icon" href={base + 'logo-180.png'} />
        <link rel="canonical" href={canonical} />
        {languages.map((l) => (
          <link key={l} rel="alternate" hrefLang={l} href={absolute(pathFor(l, page))} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={absolute(pathFor('ru', page))} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="PlaySpace" />
        <meta property="og:locale" content={lang === 'ru' ? 'ru_RU' : 'en_US'} />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1920" />
        <meta property="og:image:height" content="1080" />
        <meta property="og:image:alt" content={lang === 'ru' ? 'PlaySpace 2.5.0 — новогоднее обновление' : 'PlaySpace 2.5.0 — New Year Update'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <meta name="twitter:image:alt" content={lang === 'ru' ? 'PlaySpace 2.5.0 — новогоднее обновление' : 'PlaySpace 2.5.0 — New Year Update'} />
        {page === 'home' && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
          />
        )}
        {styles}
        <script type="module" src={base + bundle.file} />
      </head>
      <body data-page={page} className={festive ? 'festive' : undefined}>
        <Header lang={lang} page={page} />
        <main id="main">
          {page === 'home' ? (
            <Home lang={lang} />
          ) : page === 'download' ? (
            <Download lang={lang} />
          ) : page === 'updates' ? (
            <Updates lang={lang} />
          ) : page === 'community-plus' ? (
            <CommunityPlus lang={lang} />
          ) : (
            <PlusLegal lang={lang} page={page} />
          )}
          {(page === 'home' || page === 'download') && <FAQ lang={lang} />}
          {!page.startsWith('community-plus/') && <Support lang={lang} />}
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  )
}

function save(file: string, text: string) {
  const target = join('dist', file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, text + '\n', 'utf8')
}
const urls: string[] = []
for (const page of pages)
  for (const lang of languages) {
    const url = pathFor(lang, page)
    save(
      url.slice(base.length) + 'index.html',
      '<!doctype html>' + renderToStaticMarkup(<Document lang={lang} page={page} />),
    )
    urls.push(absolute(url))
  }
save(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => '  <url><loc>' + url + '</loc></url>').join('\n') +
    '\n</urlset>',
)
save('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site.href + 'sitemap.xml')
save(
  '404.html',
  '<!doctype html>' +
    renderToStaticMarkup(
      <html lang="ru">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>404 · PlaySpace</title>
          <meta name="robots" content="noindex" />
          {appIcon}
          {styles}
        </head>
        <body>
          <main className="not-found">
            <img src={base + 'logo-96.png'} alt="PlaySpace" width="72" height="72" />
            <h1>404</h1>
            <p>
              Страница не найдена · <span lang="en">Page not found</span>
            </p>
            <div className="actions">
              <a className="btn primary" href={base}>
                На главную
              </a>
              <a href={pathFor('en')} className="btn" lang="en">
                English home
              </a>
            </div>
          </main>
        </body>
      </html>,
    ),
)
unlinkSync(manifest)
console.log('Rendered ' + urls.length + ' static pages and 404 for ' + site.href)
