import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { collect, snapshot } from '../scripts/releases.mjs'

const base = 'https://github.com/d3a0g/playspace-releases/releases'
const release = (version = '2.4.0') => ({
  tag_name: 'v' + version,
  draft: false,
  prerelease: false,
  published_at: '2026-12-11T10:30:17Z',
  html_url: base + '/tag/v' + version,
  assets: [],
})
function push(row, name, downloads) {
  const item = {
    name,
    browser_download_url: `${base}/download/${row.tag_name}/${name}`,
    state: 'uploaded',
    download_count: downloads,
    size: 1024,
    digest: 'sha256:' + 'a'.repeat(64),
  }
  row.assets.push(item)
  return item
}
const exe = 'LauncherPlaySpace-2.4.0-Setup.exe'
const zip = 'LauncherPlaySpace-2.4.0-win-x64.zip'

test('2.4.1 exposes official packages and localized update and consent notes', () => {
  const row = release('2.4.1')
  push(row, 'LauncherPlaySpace-2.4.1-Setup.exe', 0)
  push(row, 'LauncherPlaySpace-2.4.1-win-x64.zip', 0)
  push(row, 'SHA256SUMS.txt', 0)
  const { latest } = snapshot([row], row)
  assert.equal(latest.setup.url, base + '/download/v2.4.1/LauncherPlaySpace-2.4.1-Setup.exe')
  assert.equal(latest.zip.url, base + '/download/v2.4.1/LauncherPlaySpace-2.4.1-win-x64.zip')
  assert.equal(latest.checksums.url, base + '/download/v2.4.1/SHA256SUMS.txt')
  assert.match(latest.summary.ru, /при запуске.*по желанию/)
  assert.match(latest.summary.en, /on startup.*optional/)
})

test('counts only the exact Setup and portable ZIP names for a matching version', () => {
  const current = release()
  push(current, exe, 30)
  push(current, zip, 10)
  for (const extra of [
    'latest.json', 'latest-v2.json', 'SHA256SUMS.txt', exe + '.sig',
    'release-notes.md', 'verification.json', 'update-public-key.pub',
    'LauncherPlaySpace-2.4.0-source.zip', 'unrelated-win-x64.zip',
    'LauncherPlaySpace-2.3.0-Setup.exe',
  ]) push(current, extra, 1000)
  const legacy = release('1.0.1')
  legacy.published_at = '2026-11-05T22:24:17Z'
  push(legacy, 'PLAYSPACE-1.0.1-win-x64.zip', 2)
  const result = snapshot([legacy, current], current)
  assert.equal(result.totalDownloads, 42)
  assert.equal(result.latest.checksums.name, 'SHA256SUMS.txt')
  assert.equal(result.latest.setup.sha256, 'a'.repeat(64))
  assert.equal(result.releases[1].setup, null)
  assert.equal(result.releases[1].zip.downloads, 2)
})

test('filters drafts and previews, uses /latest even when a newer stable tag exists', () => {
  const current = release()
  const newer = release('2.5.0')
  newer.published_at = '2027-01-02T03:04:05Z'
  newer.body = 'INTERNAL_MESSAGE'
  push(newer, 'LauncherPlaySpace-2.5.0-Setup.exe', 9)
  const draft = { ...newer, draft: true }
  const preview = { ...newer, prerelease: true }
  const beta = release('2.5.0-beta.1')
  const result = snapshot([current, draft, preview, newer, beta], current)
  assert.equal(result.latest.version, '2.4.0')
  assert.equal(result.releases[0].version, '2.5.0')
  assert.equal(result.releases.length, 2)
  assert.equal(result.totalDownloads, 9)
  assert(!JSON.stringify(result).includes(newer.body))
  assert.throws(() => snapshot([draft], draft))
  assert.throws(() => snapshot([preview], preview))
})

test('omits unfinished downloads and handles missing metadata without inventing links', () => {
  const current = release()
  push(current, exe, 4).state = 'starter'
  push(current, zip, 1).digest = null
  const result = snapshot([current], current)
  assert.equal(result.latest.setup, null)
  assert.equal(result.latest.zip.sha256, null)
  assert.equal(result.latest.checksums, null)
  assert.equal(result.totalDownloads, 1)
  assert.equal(result.latest.url, current.html_url)
  assert.throws(() => snapshot([], current))
  assert.throws(() => snapshot([current, current], current))
  assert.throws(() => snapshot([release()], release()), /No supported Windows release packages/)
})

test('rejects external URLs, unexpected paths, broken counters and malformed digests', () => {
  for (const unsafe of [
    { browser_download_url: 'https://example.org/' + exe },
    { browser_download_url: base + '/download/v2.4.0/' + exe + '?token=oops' },
    { download_count: -1 }, { download_count: undefined }, { size: 0 }, { digest: 'sha256:beef' },
  ]) {
    const current = release()
    Object.assign(push(current, exe, 1), unsafe)
    assert.throws(() => snapshot([current], current))
  }
  const bad = { ...release(), html_url: 'https://github.com/other/project' }
  assert.throws(() => snapshot([bad], bad))
})

test('reads all API pages once and keeps only one copy of /latest in the count', async () => {
  const calls = []
  const page = Array.from({ length: 100 }, (_, i) => release('1.1.' + i))
  const newest = release()
  push(newest, exe, 9)
  const result = await collect(async path => {
    calls.push(path)
    if (path === '/latest') return newest
    if (path.endsWith('page=1')) return page
    return [release()]
  })
  assert.deepEqual(calls, ['?per_page=100&page=1', '?per_page=100&page=2', '/latest'])
  assert.equal(result.releases.length, 101)
  assert.equal(result.totalDownloads, 9)
  await assert.rejects(collect(async () => null))
  await assert.rejects(collect(async () => page), /Repeated release page/)
})

test('the checked-in snapshot only links to official release files', async () => {
  const data = JSON.parse(await readFile(new URL('../src/releases.json', import.meta.url), 'utf8'))
  verifySnapshot(data)
})

function verifySnapshot(data) {
  assert(Number.isFinite(Date.parse(data.updatedAt)))
  const versions = new Set()
  let count = 0
  for (const r of data.releases) {
    assert.match(r.version, /^\d+\.\d+\.\d+$/)
    assert(!versions.has(r.version))
    versions.add(r.version)
    assert.equal(r.url, base + '/tag/v' + r.version)
    assert(r.summary.ru.trim() && r.summary.en.trim())
    const prefix = r.version === '1.0.1' ? 'PLAYSPACE' : 'LauncherPlaySpace'
    const names = {
      setup: `${prefix}-${r.version}-Setup.exe`,
      zip: `${prefix}-${r.version}-win-x64.zip`,
      checksums: 'SHA256SUMS.txt',
    }
    if (r.version === '2.5.0') {
      names.webSetup = 'PlaySpace-2.5.0-Setup.exe'
      assert(r.webSetup && r.setup && r.zip && r.checksums, 'incomplete 2.5.0 release')
      assert.match(r.setup.sha256, /^[0-9a-f]{64}$/)
      assert.equal(r.webSetup.sha256, r.setup.sha256, 'installer hash mismatch')
      assert.equal(r.webSetup.size, r.setup.size, 'installer size mismatch')
    } else {
      assert.equal(r.webSetup, undefined, 'unexpected web installer')
    }
    for (const [type, name] of Object.entries(names)) {
      const file = r[type]
      if (!file) continue
      assert.equal(file.name, name)
      assert.equal(file.url, `${base}/download/v${r.version}/${name}`)
      assert(Number.isSafeInteger(file.size) && file.size > 0)
      assert(Number.isSafeInteger(file.downloads) && file.downloads >= 0)
      if (type !== 'checksums') count += file.downloads
    }
  }
  assert.equal(data.totalDownloads, count)
  assert.deepEqual(data.latest, data.releases.find(r => r.version === data.latest.version))
}

test('the snapshot counts each installer URL and ZIP, excluding checksums and signatures', () => {
  const item = complete('2.5.0')
  item.assets.find(a => a.name === 'PlaySpace-2.5.0-Setup.exe').download_count = 7
  item.assets.find(a => a.name === 'SHA256SUMS.txt').download_count = 19
  push(item, 'LauncherPlaySpace-2.5.0-Setup.exe.sig', 21)
  const data = snapshot([item], item)
  assert.equal(data.totalDownloads, 5 + 2 + 7)
  verifySnapshot(data)
  assert.throws(() => verifySnapshot({ ...data, totalDownloads: 5 + 2 }))
  assert.throws(() => verifySnapshot({ ...data, totalDownloads: 5 + 2 + 7 + 7 }))
  for (const change of [
    file => { file.sha256 = 'f'.repeat(64) },
    file => { file.size++ },
    file => { file.url = 'https://example.org/PlaySpace-2.5.0-Setup.exe' },
    file => { file.downloads = -1 },
  ]) {
    const broken = structuredClone(data)
    change(broken.releases[0].webSetup)
    assert.throws(() => verifySnapshot(broken))
  }

})

function complete(version) {
  const row = release(version)
  push(row, 'LauncherPlaySpace-' + version + '-Setup.exe', 5)
  push(row, 'LauncherPlaySpace-' + version + '-win-x64.zip', 2)
  push(row, 'SHA256SUMS.txt', 0)
  if (version === '2.5.0') push(row, 'PlaySpace-2.5.0-Setup.exe', 3)
  return row
}

test('2.5.0 staged website rollout leaves the updater on its previous release', async () => {
  const current = complete('2.4.1'), next = complete('2.5.0')
  const rows = [next, current]
  const calls = []
  const read = async path => {
    calls.push(path)
    if (path === '/latest') return current
    if (path === '/tags/v2.5.0') return next
    return rows
  }
  const { latest, releases } = await collect(read, true)
  assert.deepEqual(calls, ['?per_page=100&page=1', '/latest', '/tags/v2.5.0'])
  assert.equal(latest.version, '2.5.0')
  assert.equal(latest.setup.url, base + '/download/v2.5.0/LauncherPlaySpace-2.5.0-Setup.exe')
  assert.equal(latest.webSetup.url, base + '/download/v2.5.0/PlaySpace-2.5.0-Setup.exe')
  assert.equal(latest.webSetup.sha256, latest.setup.sha256)
  assert.equal(latest.zip.url, base + '/download/v2.5.0/LauncherPlaySpace-2.5.0-win-x64.zip')
  assert.equal(releases.length, 2)
  assert.match(latest.summary.ru, /Community — скоро открытие/)
  assert.match(latest.summary.en, /Community is coming soon/)
})

test('incomplete, private, mismatched and unavailable staged releases stop deployment', async () => {
  const previous = complete('2.4.1')
  for (const change of [
    r => { r.draft = true },
    r => { r.prerelease = true },
    r => { r.assets.pop() },
    r => { r.assets.splice(2, 1) },
    r => { r.assets.at(-1).state = 'new' },
    r => { r.assets.at(-1).digest = null },
    r => { r.assets.push(r.assets.at(-1)) },
    r => { r.assets[0].digest = null },
    r => { r.assets[0].digest = 'sha256:' + 'b'.repeat(64) },
    r => { r.assets[1].size++ },
    r => { r.tag_name = 'v2.5.1' },
    r => { r.assets[1].state = 'new' },
    r => { r.assets[1].browser_download_url = 'https://example.org/' },
  ]) {
    const next = complete('2.5.0')
    change(next)
    await assert.rejects(collect(async path => path === '/latest' ? previous :
      path === '/tags/v2.5.0' ? next : [complete('2.5.0'), previous], true))
  }
  await assert.rejects(collect(async path => path === '/latest' ? previous :
    path === '/tags/v2.5.0' ? complete('2.5.0') : [previous], true))
})

test('after the OTA switch, respect 2.5.0 and newer releases without pinning 2.5.0', async () => {
  for (const v of ['2.5.0', '2.5.1', '2.10.0', '3.0.0']) {
    const item = complete(v)
    const result = await collect(async path => {
      assert(!path.includes('tags'))
      return path === '/latest' ? item : [item]
    }, true)
    assert.equal(result.latest.version, v)
  }
})

test('two matching API views still fail if web and OTA setup differ', async () => {
  for (const field of ['digest', 'size']) {
    const next = complete('2.5.0')
    next.assets.at(-1)[field] = field === 'digest' ? 'sha256:' + 'c'.repeat(64) : 2048
    await assert.rejects(collect(async path => path === '/latest' ? next : [next], true), /exact copy/)
  }
  const next = complete('2.5.0')
  const result = await collect(async path => path === '/latest' ? next : [next], true)
  assert.equal(result.totalDownloads, 5 + 2 + 3)
})
