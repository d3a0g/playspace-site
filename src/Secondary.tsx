import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileArchive,
  FileCheck2,
  LifeBuoy,
  Search,
} from 'lucide-react'
import { base, repo, pathFor, type Lang, fallback, dateText, sizeText, festive } from './site'
import feed, { webSetup, type Asset as Package } from './feed'

type Props = { lang: Lang }

const { latest, releases } = feed

export function Orbit() {
  return (
    <picture className="ps-sub-orbit">
      {festive && <source srcSet={base + 'sky/winter.webp'} />}
      <source media="(max-width: 760px)" srcSet={base + 'sky/orbit-960.webp'} />
      <img src={base + 'sky/orbit-1904.webp'} alt="" fetchPriority="high" />
    </picture>
  )
}

function Published({ lang, date }: Props & { date?: string }) {
  return date && Number.isFinite(Date.parse(date)) ? (
    <time dateTime={date}>{dateText(lang, date)}</time>
  ) : null
}

function PackageButton({
  lang,
  file,
  zip = false,
  primary = false,
}: Props & {
  file: Package
  zip?: boolean
  primary?: boolean
}) {
  const Icon = zip ? FileArchive : ArrowDownToLine
  return (
    <a
      className={primary ? 'btn primary' : 'btn'}
      href={file.url}
      data-download={zip ? 'zip' : 'setup'}
      referrerPolicy="no-referrer"
    >
      <Icon size={20} aria-hidden="true" />
      {lang === 'ru' ? 'Скачать' : 'Download'} {zip ? 'ZIP' : 'Setup'}
      {file.size > 0 && <span className="ps-sub-size">{sizeText(lang, file.size)}</span>}
    </a>
  )
}

function Verification({ lang }: Props) {
  const ru = lang === 'ru'
  const files = [webSetup, latest?.zip].filter((file): file is Package =>
    Boolean(file?.url && file.name),
  )
  return (
    <>
      <h3>{ru ? 'Проверка загрузки' : 'Verify your download'}</h3>
      <p>
        {ru
          ? 'Перед запуском сравните SHA-256 скачанного файла с контрольной суммой для той же версии. Если они отличаются, удалите файл и скачайте его заново с GitHub.'
          : 'Before opening the file, compare its SHA-256 hash with the checksum for the same version. If they differ, delete the file and download it again from GitHub.'}
      </p>
      {latest?.setup && ['2.4.0', '2.4.1', '2.5.0'].includes(latest.version) && (
        <p>
          {ru
            ? `Установщик ${latest.version} не подписан Windows Authenticode. Windows может показать предупреждение при запуске. При обновлении PlaySpace отдельно проверяет подпись Tauri.`
            : `The ${latest.version} installer has no Windows Authenticode signature. Windows may show a warning when you run it. PlaySpace checks a separate Tauri signature during automatic updates.`}
        </p>
      )}
      <a className="textlink" href={latest?.checksums?.url || latest?.url || fallback}>
        <FileCheck2 size={18} aria-hidden="true" />
        {latest?.checksums?.url ? 'SHA256SUMS.txt' : ru ? 'Файлы на GitHub' : 'Files on GitHub'}
      </a>
      {latest?.webSetup && latest.setup && (
        <p>
          {ru
            ? 'Для сравнения с SHA256SUMS.txt используйте строку с исходным именем установщика '
            : 'In SHA256SUMS.txt, compare the hash with the original installer name '}
          <a data-download="setup-ota" href={latest.setup.url} referrerPolicy="no-referrer" style={{ overflowWrap: 'anywhere' }}>
            {latest.setup.name}
          </a>
          {ru ? '. Оба файла идентичны.' : '. Both files are identical.'}
        </p>
      )}
      {files.length > 0 && (
        <details className="ps-sub-hash">
          <summary>
            {ru ? 'Как проверить SHA-256 в PowerShell' : 'How to check SHA-256 in PowerShell'}
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p>
            {ru
              ? 'Откройте PowerShell в папке загрузки. Выполните команду для своего файла и сравните значение Hash с опубликованной суммой. Регистр букв не важен.'
              : 'Open PowerShell in your download folder. Run the command for your file and compare the Hash value with the published checksum. Letter case does not matter.'}
          </p>
          {files.map((file) => (
            <div key={file.name}>
              <code>{`Get-FileHash -Algorithm SHA256 -LiteralPath ".\\${file.name}"`}</code>
                      {file.sha256 && <>
                <samp>SHA-256 · {file.sha256}</samp>
                <button hidden data-copy={file.sha256} aria-live="polite" type="button" className="textlink">{ru?'Скопировать SHA-256':'Copy SHA-256'}</button>
              </>}
            </div>
          ))}
        </details>
      )}
    </>
  )
}

export function Download({ lang }: Props) {
  const ru = lang === 'ru'
  const setup = webSetup
  const zip = latest?.zip
  return (
    <>
      <div className="ps-sub-hero setup-intro">
        <Orbit />
        <div className="wrap">
          <div className="setup-copy">
          <div className="eyebrow">Stable {latest?.version} · Windows 10 / 11 x64</div>
          <h1>
            {ru ? 'Скачать' : 'Download'} <span>PlaySpace</span>
          </h1>
          <p className="ps-sub-lead">
            {ru
              ? 'Для обычной установки выберите Setup. Вариант ZIP запускается после распаковки. Оба используют один локальный профиль Windows.'
              : 'Choose Setup for a guided installation or extract the ZIP to run the app directly. Both use the same local Windows profile.'}
          </p>
          <div className="ps-sub-actions">
            {setup?.url && <PackageButton lang={lang} file={setup} primary />}
            {zip?.url && <PackageButton lang={lang} file={zip} zip primary={!setup?.url} />}
            {!setup?.url && !zip?.url && (
              <a className="btn primary" href={fallback} data-download="page" referrerPolicy="no-referrer">
                {ru ? 'Последний выпуск на GitHub' : 'Latest release on GitHub'}{' '}
                <ArrowUpRight size={19} aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="ps-sub-meta">
            {latest?.version && <strong>v{latest.version}</strong>}
            <Published lang={lang} date={latest?.publishedAt} />
            <a className="textlink" href={pathFor(lang, 'updates')}>
              {ru ? 'Что нового' : 'What’s new'} <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          </div>
          <figure className="setup-shot"><img src={base+'stable-250/setup.webp'} width="1100" height="700" alt={ru?'Окно завершения установки PlaySpace':'PlaySpace setup completed, Russian interface'}/></figure>
        </div>
      </div>
      <div className="wrap setup-status">{ru?'Библиотека и локальные инструменты доступны без входа.':'No sign-in required for your library and local tools.'} <a className="textlink" href={pathFor(lang,'community-plus')}>{ru?'Почему Community недоступно?':'Why is Community unavailable?'}</a></div>
      <section className="wrap ps-sub-install">
        <div>
          <h2>{ru ? 'Как установить' : 'How to install'}</h2>
          <a className="textlink" href={repo + '/issues'}>
            <LifeBuoy size={18} aria-hidden="true" />
            {ru ? 'Техническая поддержка' : 'Technical support'}
          </a>
        </div>
        <div className="ps-sub-guide">
          <div>
            <h3>{ru ? 'Системные требования' : 'System requirements'}</h3>
            <p>
              {ru
                ? 'Подойдёт Windows 10 версии 1809 или новее либо Windows 11 на компьютере x64. Обоим вариантам нужен Microsoft Edge WebView2 Runtime. Установщик может загрузить его через интернет. Для запуска из ZIP установите компонент заранее.'
                : 'Use a PC running Windows 10 version 1809 or later or Windows 11 on x64. Both packages require Microsoft Edge WebView2 Runtime. Setup can download it online. For the ZIP version, install the runtime first.'}
            </p>
            <a
              className="textlink"
              href="https://developer.microsoft.com/en-us/microsoft-edge/webview2/#download"
            >
              {ru ? 'WebView2 на сайте Microsoft' : 'Get WebView2 from Microsoft'}{' '}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          {setup?.url && (
            <div>
              <h3>{ru ? 'Установщик Setup' : 'Setup installer'}</h3>
              <p>
                {ru
                  ? 'Скачайте EXE, проверьте файл и запустите установщик. Следуйте подсказкам на экране. Если вы обновляете PlaySpace, сначала закройте лаунчер и установите новую версию поверх текущей.'
                  : 'Download the EXE, verify the file and run the installer. Follow the on-screen instructions. If you’re updating PlaySpace, close the launcher first and install the new version over the existing one.'}
              </p>
            </div>
          )}
          {zip?.url && (
            <div>
              <h3>{ru ? 'Версия в ZIP' : 'Portable ZIP'}</h3>
              <p>
                {ru
                  ? 'Проверьте архив и распакуйте его целиком в отдельную папку. Откройте LauncherPlaySpace.exe из этой папки. Установщик и ZIP используют один локальный профиль Windows. Не запускайте обе версии одновременно.'
                  : 'Verify the archive and extract all of its contents into a separate folder. Open LauncherPlaySpace.exe from that folder. Setup and ZIP use the same local Windows profile. Do not run both copies at once.'}
              </p>
            </div>
          )}
          <div>
            <Verification lang={lang} />
          </div>
        </div>
      </section>
    </>
  )
}

export function Updates({ lang }: Props) {
  const ru = lang === 'ru'
  const count = feed.totalDownloads
  const plural = new Intl.PluralRules(lang).select(count)
  const downloads = ru
    ? (plural === 'one' ? 'загрузка' : plural === 'few' ? 'загрузки' : 'загрузок') +
      ' Setup и ZIP за всё время'
    : (count === 1 ? 'Setup or ZIP download' : 'Setup and ZIP downloads') + ' across all releases'
  return (
    <>
      <div className="ps-sub-hero ps-sub-history">
        <Orbit />
        <div className="wrap">
          <div className="eyebrow">PlaySpace · Windows x64</div>
          <h1>{ru ? 'История версий' : 'Release history'}</h1>
          <p className="ps-sub-lead">{ru?'Начните с актуальной версии или найдите установщик предыдущего выпуска.':'Get the current release or find an installer from a previous version.'}</p>
          <a className="btn primary" href={pathFor(lang, 'download')} data-download="page">
            <ArrowDownToLine size={19} aria-hidden="true" />
            {ru ? 'Скачать PlaySpace' : 'Download PlaySpace'} {latest?.version}
          </a>
          {Number.isSafeInteger(count) && count >= 0 && Number.isFinite(Date.parse(feed.updatedAt)) && (
            <p className="ps-sub-stats">
              <strong>{count.toLocaleString(ru ? 'ru-RU' : 'en-US')}</strong>
              {downloads}
              <span>
                {ru ? 'Данные на' : 'As of'} <Published lang={lang} date={feed.updatedAt} />
              </span>
            </p>
          )}
        </div>
      </div>
      <div className="wrap ps-sub-versions">
        <div className="filter-field" data-filter=".ps-sub-release" hidden>
          <Search size={18}/><input type="search" autoComplete="off" maxLength={70} placeholder={ru?'Поиск по версии или названию функции':'Find a release or feature'} aria-label={ru?'Поиск обновлений':'Search releases'}/>
          <output aria-live="polite"/>
        </div>
        {releases?.length ? (
          releases.map((release) => (
            <article className="ps-sub-release" key={release.version} id={'v' + release.version}>
              <div>
                <h2>
                  {release.version}{' '}
                  {release.version === latest?.version && <small>{ru ? 'Актуальная' : 'Latest'}</small>}
                </h2>
                <Published lang={lang} date={release.publishedAt} />
              </div>
              <div>
                <p>{release.summary?.[lang]}</p>
                <a
                  href={release.url || fallback}
                  className="textlink"
                  aria-label={(ru ? 'Выпуск на GitHub ' : 'Release on GitHub ') + release.version}
                >
                  {ru ? 'Выпуск на GitHub' : 'Release on GitHub'}{' '}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="ps-sub-packages">
                {release.setup?.url && (
                  <a
                    className="btn"
                    href={release.setup.url}
                    data-download="setup"
                    referrerPolicy="no-referrer"
                    aria-label={(ru ? 'Скачать Setup ' : 'Download Setup ') + release.version}
                  >
                    <ArrowDownToLine size={16} aria-hidden="true" />
                    Setup
                  </a>
                )}
                {release.zip?.url && (
                  <a
                    className="btn"
                    href={release.zip.url}
                    data-download="zip"
                    referrerPolicy="no-referrer"
                    aria-label={(ru ? 'Скачать ZIP ' : 'Download ZIP ') + release.version}
                  >
                    <FileArchive size={16} aria-hidden="true" />
                    ZIP
                  </a>
                )}
              </div>
            </article>
          ))
        ) : (
          <a className="textlink" href={fallback}>
            {ru ? 'Последний выпуск на GitHub' : 'Latest release on GitHub'}{' '}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  )
}
