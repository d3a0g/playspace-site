export const site = new URL(
  (process.env.SITE_URL || 'https://d3a0g.github.io/playspace-site/').replace(/\/*$/, '/'),
)
if (site.protocol !== 'https:' || site.search || site.hash || site.username || site.password) {
  throw new Error('SITE_URL must be an HTTPS address without query, credentials or hash')
}
export const base = site.pathname
// The daily Pages build changes the decorations without a client-side theme flash.
export function isNewYear(date: Date) {
  return date.getUTCMonth() === 11 || (date.getUTCMonth() === 0 && date.getUTCDate() <= 14)
}
export const festive = isNewYear(new Date())
export const wallpaperUrl = 'https://steamcommunity.com/sharedfiles/filedetails/?id=3859068842'
export const languages = ['ru', 'en'] as const
export const pages = ['home', 'download', 'updates'] as const
export type Lang = (typeof languages)[number]
export type Page = (typeof pages)[number]
export const pathFor = (lang: Lang, page: Page = 'home') =>
  base + (lang === 'en' ? 'en/' : '') + (page === 'home' ? '' : page + '/')
export const absolute = (path: string) => new URL(path, site).href
export const fallback = 'https://github.com/d3a0g/playspace-releases/releases/latest'
export const repo = 'https://github.com/d3a0g/LauncherPlaySpace'
export const docs = repo + '/blob/main/docs/'
export const dateText = (lang: Lang, iso: string) =>
  new Date(iso).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
export const sizeText = (lang: Lang, bytes: number) =>
  (bytes / 1e6).toLocaleString(lang, { maximumFractionDigits: 2 }) + (lang === 'ru' ? ' МБ' : ' MB')
export const meta = {
  ru: {
    home: [
      'PlaySpace — бесплатный игровой лаунчер для Windows',
      'Объедините игры из Steam, Epic Games и Riot. Управляйте модификациями, сравнивайте производительность игровых сессий и находите причины сбоев с PlaySpace Doctor.',
    ],
    download: [
      'Скачать PlaySpace для Windows 10 и 11 x64 — Setup и ZIP',
      'Скачайте последнюю версию PlaySpace бесплатно. Официальный установщик, архив ZIP, системные требования, контрольные суммы и пошаговая инструкция.',
    ],
    updates: [
      'Обновления PlaySpace — история версий лаунчера',
      'Что изменилось в PlaySpace. Даты выхода, краткие описания, установщики и архивы предыдущих версий из официального репозитория лаунчера.',
    ],
  },
  en: {
    home: [
      'PlaySpace — Free game launcher for Windows',
      'Bring your Steam, Epic Games and Riot libraries together. Manage mods, compare gaming sessions and troubleshoot your PC with PlaySpace Doctor.',
    ],
    download: [
      'Download PlaySpace for Windows 10 and 11 x64 — Setup and ZIP',
      'Get the latest free PlaySpace installer or portable ZIP. Check Windows requirements, verify checksums and follow the installation guide.',
    ],
    updates: [
      'PlaySpace updates — Release history and downloads',
      'Browse PlaySpace release dates and highlights. Read official release notes and download the installer or archive for an earlier version.',
    ],
  },
}
