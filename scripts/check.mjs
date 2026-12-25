import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const defaultSite = 'https://d3a0g.github.io/playspace-site/'
const routes = ['', 'download/', 'updates/', 'community-plus/', 'community-plus/offer/', 'community-plus/privacy/', 'community-plus/terms/', 'community-plus/archive/', 'community-plus/archive/community-plus-npd-v1/', 'community-plus/history/']
const languages = { ru: '', en: 'en/' }
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function decode(value) {
  return value.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, (_, key) => {
    if (key.startsWith('#')) return String.fromCodePoint(Number(key.slice(1).replace(/^x/i, '0x')))
    return entities[key.toLowerCase()]
  })
}

// Read the quoted attributes emitted by the static renderer. Inline code and
// comments are never links, but script src attributes still need checking.
function parse(html) {
  const tags = []
  const schemas = []
  const text = html.replace(/<!--[\s\S]*?-->/g, '').replace(
    /(<(script|style)\b[^>]*>)([\s\S]*?)<\/\2\s*>/gi,
    (_, start, name, body) => {
      if (name.toLowerCase() === 'script' && /application\/ld\+json/i.test(start)) schemas.push(body)
      return start
    },
  )
  for (const [, tag, raw] of text.matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const attrs = Object.create(null)
    for (const [, key, double, single, bare] of raw.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attrs[key.toLowerCase()] = decode(double ?? single ?? bare)
    }
    tags.push({ tag: tag.toLowerCase(), attrs })
  }
  return { tags, schemas, title: text.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1].trim() }
}

function application(value) {
  if (Array.isArray(value)) return value.some(application)
  return value?.['@type'] === 'SoftwareApplication' || Boolean(value?.['@graph'] && application(value['@graph']))
}

// Map keys are POSIX paths relative to dist, including binary assets. Validate
// against the map, not the host filesystem, so path case matters on Windows.
export function checkSite(files, siteUrl) {
  const base = new URL((siteUrl || defaultSite).replace(/\/*$/, '/'))
  if (base.protocol !== 'https:' || base.search || base.hash || base.username || base.password) {
    throw new Error('Invalid HTTPS SITE_URL')
  }
  const errors = []
  const pages = new Map()
  const urls = new Set()
  const seen = new Set()
  const sitemap = new Set(Array.from((files.get('sitemap.xml') ?? '').matchAll(/<loc>(.*?)<\/loc>/gs), m => decode(m[1].trim())))
  const robots = files.get('robots.txt') ?? ''
  if (robots.match(/^sitemap:\s*(\S+)/im)?.[1] !== base.href + 'sitemap.xml' || /^disallow:\s*\/\s*$/im.test(robots)) {
    errors.push('robots.txt must allow crawling and reference sitemap.xml')
  }

  for (const [file, html] of files) {
    if (!file.endsWith('.html')) continue
    const page = parse(html)
    const ids = new Set()
    for (const { attrs } of page.tags) {
      if (!attrs.id) continue
      if (ids.has(attrs.id)) errors.push(file + ' duplicate id #' + attrs.id)
      ids.add(attrs.id)
    }
    pages.set(file, { ...page, ids })
  }

  for (const prefix of Object.values(languages)) {
    for (const route of routes) {
      const file = prefix + route + 'index.html'
      if (!pages.has(file)) errors.push('Missing page ' + file)
      const canonical = base.href + prefix + route
      if (!sitemap.delete(canonical)) errors.push('Missing sitemap URL ' + canonical)
    }
  }
  for (const extra of sitemap) errors.push('Unexpected sitemap URL ' + extra)

  for (const [file, { tags, schemas, title }] of pages) {
    const path = file.replace(/(^|\/)index\.html$/, '$1')
    const canonical = base.href + path
    const issue = message => errors.push(file + ' ' + message)
    const meta = new Map()
    const links = new Map()
    function check(raw, anchor = false) {
      try {
        if (!raw || raw !== raw.trim() || raw === '#' || /^(?:\/\/)|[\\\u0000-\u001f]/.test(raw)) {
          throw new Error('Invalid link')
        }
        const url = new URL(raw, canonical)
        if (anchor && ['mailto:', 'tel:'].includes(url.protocol) && url.pathname) return
        if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Unsafe URL')
        urls.add(url.href)
        if (url.origin !== base.origin) return
        if (!url.pathname.startsWith(base.pathname)) throw new Error('Outside site base')
        const target = decodeURIComponent(url.pathname.slice(base.pathname.length))
        const resolved = target.endsWith('/') || !target ? target + 'index.html' : target
        if (!files.has(resolved)) throw new Error('Missing file')
        if (url.hash && pages.has(resolved) && !pages.get(resolved).ids.has(decodeURIComponent(url.hash.slice(1)))) {
          throw new Error('Missing anchor')
        }
      } catch (error) {
        issue(error.message + ' ' + JSON.stringify(raw))
      }
    }

    for (const { tag, attrs } of tags) {
      if (tag === 'img' && !('alt' in attrs)) issue('Missing alt for ' + attrs.src)
      if (tag === 'link') links.set(attrs.rel === 'alternate' ? attrs.hreflang : attrs.rel, attrs.href)
      if (tag === 'meta') meta.set(attrs.name ?? attrs.property, attrs.content?.trim())
      if ('href' in attrs) check(attrs.href, tag === 'a')
      if ('src' in attrs) check(attrs.src)
      if ('poster' in attrs) check(attrs.poster)
      const srcset = attrs.srcset ?? attrs.imagesrcset
      if (srcset !== undefined) {
        for (const item of srcset.split(',')) check(item.trim().split(/\s+/)[0])
      }
    }
    if (file === '404.html') {
      if (!/noindex/i.test(meta.get('robots'))) issue('404 should have noindex')
      continue
    }
    const lang = path.startsWith('en/') ? 'en' : 'ru'
    const route = path.slice(languages[lang].length)
    if (tags.find(t => t.tag === 'html')?.attrs.lang?.split('-')[0] !== lang) issue('Incorrect page language')
    if (tags.filter(t => t.tag === 'h1').length !== 1) issue('Expected one h1')
    if (/noindex/i.test(meta.get('robots'))) issue('Page marked noindex')
    for (const [key, value] of [['title', title], ['description', meta.get('description')]]) {
      if (!value || seen.has(key + value)) issue('Missing or duplicate ' + key)
      seen.add(key + value)
    }
    if (links.get('canonical') !== canonical) issue('Incorrect canonical')
    if (!links.get('icon')) issue('Missing favicon')
    for (const [locale, prefix] of Object.entries(languages)) {
      if (links.get(locale) !== base.href + prefix + route) issue('Incorrect hreflang ' + locale)
    }
    if (meta.get('og:url') !== canonical) issue('Incorrect og:url')
    for (const key of ['og:title', 'og:description', 'og:image', 'twitter:card']) {
      if (!meta.get(key)) issue('Missing ' + key)
    }
    for (const key of ['og:image', 'twitter:image']) {
      if (meta.get(key)) check(meta.get(key))
    }
    try {
      if (!schemas.map(s => JSON.parse(s)).some(application) && !route) issue('Missing SoftwareApplication')
    } catch {
      issue('Invalid JSON-LD')
    }
  }
  return { errors, pages: pages.size, urls: urls.size }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = fileURLToPath(new URL('../dist/', import.meta.url))
  const files = new Map()
  for (const item of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!item.isFile()) continue
    const path = join(item.parentPath, item.name)
    const name = relative(dir, path).split(sep).join('/')
    files.set(name, /\.html$|^(robots\.txt|sitemap\.xml)$/.test(name) ? readFileSync(path, 'utf8') : '')
  }
  const { errors, pages, urls } = checkSite(files, process.env.SITE_URL)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else {
    console.log('Checked ' + pages + ' pages and ' + urls + ' distinct URLs (offline)')
  }
}
