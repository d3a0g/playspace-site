import { writeFile, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const repository = 'd3a0g/playspace-releases'
const web = `https://github.com/${repository}/releases`
const api = `https://api.github.com/repos/${repository}/releases`
const output = new URL('../src/releases.json', import.meta.url)
const stableTag = /^v\d+\.\d+\.\d+$/

// Editorial summaries of the public releases. Never send raw GitHub Markdown to the browser.
const summaries = {
  '2.5.0': {
    ru: 'Находите установленные игры, настраивайте графику и следите за нагрузкой на ПК. Smart Optimize подбирает настройки для поддерживаемых игр. В мастерской доступны моды и резервные копии сохранений. Библиотека и локальные инструменты работают без входа. PlaySpace Community — скоро открытие. Пока мы готовим серверы, регистрация, профили и сообщения недоступны.',
    en: 'Find installed games, adjust graphics and monitor PC performance. Smart Optimize recommends settings for supported games. Manage mods and back up saves in Workshop. No sign-in is needed for your library or local tools. PlaySpace Community is coming soon. Registration, profiles and messages are unavailable while we prepare the servers.',
  },
  '2.4.1': {
    ru: 'В онлайн-режиме PlaySpace сообщает о новых версиях при запуске. Статистику использования и отчёты об ошибках можно включить по желанию. В настройках конфиденциальности можно посмотреть состав данных, отозвать согласие и удалить отправленные события.',
    en: 'When online, PlaySpace announces new versions on startup. Usage statistics and error reports are optional. In Privacy, review what you share, withdraw consent or delete uploaded events.',
  },
  '2.4.0': {
    ru: 'Performance записывает показатели ПК и сравнивает игровые сессии. Doctor помогает найти причины проблем с запуском. Появились сезонные темы и обновления оформления через Live Design.',
    en: 'Performance records hardware metrics and compares game sessions. Doctor helps diagnose launch issues. Seasonal themes and Live Design updates bring new looks to the launcher.',
  },
  '2.3.0': {
    ru: 'Сборки Thunderstore можно сравнивать и передавать друзьям. Мастерская проверяет зависимости, восстанавливает файлы и обновляет отдельные моды.',
    en: 'Compare Thunderstore mod packs and share them with friends. Workshop checks dependencies, restores files and updates individual mods.',
  },
  '2.2.0': {
    ru: 'Зимняя тема объединила библиотеку, настройки, мастерскую и режим большого экрана. В настройках можно выбрать сезонное оформление и уменьшить движение снега.',
    en: 'The winter theme extends across the library, settings, Workshop and Big Screen. Choose seasonal styling or reduce snow motion in settings.',
  },
  '2.1.0': {
    ru: 'В библиотеке появились умные коллекции и профили запуска. PlaySpace создаёт резервные копии сохранений после игры и пропускает дубликаты.',
    en: 'The library gains smart collections and launch profiles. PlaySpace can back up saves after a game closes and skip duplicates.',
  },
  '2.0.0': {
    ru: 'Обновлённый интерфейс доступен на русском и английском языках. Добавлен режим большого экрана с управлением с клавиатуры или геймпада.',
    en: 'A redesigned interface supports Russian and English. Big Screen mode lets you navigate with a keyboard or a gamepad.',
  },
  '1.0.6': {
    ru: 'Лаунчер загружает обновления, проверяет контрольную сумму установщика и перезапускается после установки. В библиотеке можно объединять дубликаты игр.',
    en: 'The launcher downloads updates, checks the installer checksum and restarts after installation. Duplicate games can be merged in the library.',
  },
  '1.0.5': {
    ru: 'Добавлены установщик, мастер первого запуска и история версий. Расширена поддержка модов и графических настроек.',
    en: 'An installer, a setup wizard and release history are now available. More games support mods and graphics settings.',
  },
  '1.0.4': {
    ru: 'Появились центр загрузок, наборы модов и собственные коллекции. Поиск по Ctrl+K охватывает игры, рекомендации и команды.',
    en: 'A download center, mod sets and custom collections join the launcher. Ctrl+K searches games, recommendations and commands.',
  },
  '1.0.3': {
    ru: 'Исходный код опубликован под лицензией MIT. Обновлены поиск и коллекции, добавлена навигация с помощью Escape.',
    en: 'The source code is available under the MIT license. Search and collections have been updated, and Escape now navigates back.',
  },
  '1.0.2': {
    ru: 'Программа получила имя LauncherPlaySpace.exe. Библиотека, статистика Steam и настройки остались в прежнем хранилище.',
    en: 'The app was renamed to LauncherPlaySpace.exe. Library data, Steam statistics and settings stayed in their original location.',
  },
  '1.0.1': {
    ru: 'Появились регулярная проверка обновлений и уведомления Windows. Подключённый профиль Steam показывает время в играх и достижения.',
    en: 'The launcher checks regularly for updates and shows Windows notifications. Linked Steam profiles display playtime and achievements.',
  },
}

function readAsset(release, name) {
  const found = release.assets.filter(a => a.name === name && a.state === 'uploaded')
  if (!found.length) return null
  const [a] = found
  const url = `${web}/download/${release.tag_name}/${name}`
  if (
    found.length !== 1 || a.browser_download_url !== url ||
    !Number.isSafeInteger(a.size) || a.size <= 0 ||
    !Number.isSafeInteger(a.download_count) || a.download_count < 0 ||
    (a.digest != null && !/^sha256:[0-9a-f]{64}$/.test(a.digest))
  ) throw new Error(`Invalid GitHub release asset: ${name}`)
  return { name, url, size: a.size, sha256: a.digest?.slice(7) ?? null, downloads: a.download_count }
}

function normalise(row) {
  const tag = row.tag_name
  if (
    row.draft !== false || row.prerelease !== false || !stableTag.test(tag) ||
    row.html_url !== `${web}/tag/${tag}` || !Array.isArray(row.assets) ||
    typeof row.published_at !== 'string' || !Number.isFinite(Date.parse(row.published_at))
  ) throw new Error('Invalid public release metadata')
  const version = tag.slice(1)
  const base = version === '1.0.1' ? 'PLAYSPACE' : 'LauncherPlaySpace'
  return {
    version,
    publishedAt: new Date(row.published_at).toISOString(),
    url: row.html_url,
    summary: summaries[version] ?? {
      ru: 'Подробный список изменений доступен на странице выпуска в GitHub.',
      en: 'Read the full list of changes on the GitHub release page.',
    },
    ...(version === '2.5.0' ? { webSetup: readAsset(row, 'PlaySpace-2.5.0-Setup.exe') } : {}),
    setup: readAsset(row, `${base}-${version}-Setup.exe`),
    zip: readAsset(row, `${base}-${version}-win-x64.zip`),
    checksums: readAsset(row, 'SHA256SUMS.txt'),
  }
}

export function snapshot(rows, latestRow, now = new Date()) {
  const latest = normalise(latestRow)
  const seen = new Set()
  const releases = []
  for (const row of rows) {
    if (row.draft || row.prerelease || !stableTag.test(row.tag_name)) continue
    if (seen.has(row.tag_name)) throw new Error('Duplicate release in paginated GitHub results')
    seen.add(row.tag_name)
    releases.push(row.tag_name === latestRow.tag_name ? latest : normalise(row))
  }
  if (!seen.has(latestRow.tag_name)) throw new Error('Latest release absent from public history')
  if (!releases.some(r => r.setup || r.zip)) throw new Error('No supported Windows release packages found')
  releases.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  const totalDownloads = releases.reduce(
    (sum, r) => sum + (r.setup?.downloads ?? 0) + (r.webSetup?.downloads ?? 0) + (r.zip?.downloads ?? 0), 0,
  )
  if (!Number.isSafeInteger(totalDownloads)) throw new Error('Invalid total download count')
  return { updatedAt: now.toISOString(), totalDownloads, latest, releases }
}

// Only build-time code contacts GitHub. Authentication is optional for this public repo.
async function get(path) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'PlaySpace-Website',
  }
  if (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  const response = await fetch(api + path, { headers, redirect: 'error', signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`GitHub Releases returned HTTP ${response.status}`)
  return response.json()
}

export async function collect(read = get, stage250 = false) {
  const rows = []
  const firstTags = new Set()
  for (let page = 1; ; page++) {
    const next = await read(`?per_page=100&page=${page}`)
    if (!Array.isArray(next)) throw new Error('Missing GitHub release list')
    if (next.length && firstTags.has(next[0].tag_name)) throw new Error('Repeated release page')
    if (next.length) firstTags.add(next[0].tag_name)
    rows.push(...next)
    if (next.length < 100) break
  }
  let selected = await read('/latest')
  if (stage250) {
    // The website may switch before the updater. Only accept the exact public
    // release, never drafts, preview tags, guessed asset URLs or partial uploads.
    const current = normalise(selected)
    const [major, minor] = current.version.split('.').map(Number)
    if (major < 2 || (major === 2 && minor < 5)) {
      selected = await read('/tags/v2.5.0')
      if (selected.tag_name !== 'v2.5.0') throw new Error('Unexpected public release')
    }
    const candidate = normalise(selected)
    if (candidate.version === '2.5.0') {
      const row = rows.find(v => v.tag_name === 'v2.5.0')
      if (!row) throw new Error('2.5.0 absent from public history')
      const copy = normalise(row)
      if (!candidate.setup || !candidate.webSetup ||
          candidate.webSetup.sha256 !== candidate.setup.sha256 ||
          candidate.webSetup.size !== candidate.setup.size) {
        throw new Error('Public PlaySpace installer must be an exact copy of the OTA installer')
      }
      for (const kind of ['setup', 'webSetup', 'zip', 'checksums']) {
        const a = candidate[kind], b = copy[kind]
        if (!a?.sha256 || !b || b.sha256 !== a.sha256 || b.size !== a.size || b.url !== a.url) {
          throw new Error('Missing or inconsistent public 2.5.0 package')
        }
      }
    }
  }
  return snapshot(rows, selected)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = await collect(get, true)
  const temp = new URL('./releases.json.tmp', output)
  await writeFile(temp, JSON.stringify(data, null, 2) + '\n')
  await rename(temp, output)
  console.log(`PlaySpace ${data.latest.version} • ${data.releases.length} releases • ${data.totalDownloads} Setup and ZIP downloads`)
}
