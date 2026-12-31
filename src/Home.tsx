import {
  Activity,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CloudDownload,
  Download,
  Flower2,
  Gamepad2,
  HardDrive,
  Leaf,
  Maximize2,
  Moon,
  Palette,
  Play,
  Plus,
  Snowflake,
  Stethoscope,
  Sun,
  TreePine,
  Wrench,
  X,
} from 'lucide-react'
import { base, docs, fallback, pathFor, sizeText, festive, wallpaperUrl, type Lang } from './site'
import feed, { webSetup } from './feed'
import { product } from './product'

type Local = { lang: Lang }
const labels = {
  library: ['Библиотека', 'Library'],
  game: ['Страница игры', 'Game page'],
  mods: ['Мастерская', 'Workshop'],
  performance: ['Performance', 'Performance'],
  doctor: ['PlaySpace Doctor', 'PlaySpace Doctor'],
  settings: ['Настройки', 'Settings'],
  saves: ['Сохранения', 'Save backups'],
  graphics: ['Графические профили', 'Graphics profiles'],
  live: ['Live Design', 'Live Design'],
  bigscreen: ['Большой экран', 'Big Screen'],
  spring: ['Весна', 'Spring'],
  summer: ['Лето', 'Summer'],
  autumn: ['Осень', 'Autumn'],
  winter: ['Зима', 'Winter'],
  'new-year': ['Новый год', 'New Year'],
}
type Scene = keyof typeof labels
const name = (id: Scene, lang: Lang) => labels[id][lang === 'ru' ? 0 : 1]
const shot = (id: Scene, lang: Lang) => base + 'shots/' + lang + '/' + id
const alt = (id: Scene, lang: Lang) => 'PlaySpace · ' + name(id, lang)
const themes = ['library', 'spring', 'summer', 'autumn', 'winter', 'new-year'] as const
const gallery = [
  'library',
  'game',
  'mods',
  'performance',
  'doctor',
  'settings',
  'new-year',
  'bigscreen',
] as const
const slides: Scene[] = ['library', 'game', 'performance', 'bigscreen']
if (festive) slides.unshift('new-year')
const activeTheme = festive ? 'new-year' : 'winter'

function Frame({
  lang,
  id,
  priority = false,
  sizes,
  group = 'single',
}: Local & { id: Scene; priority?: boolean; sizes: string; group?: string }) {
  const prefix = shot(id, lang)
  return (
    <a className="frame" data-zoom={group} href={prefix + '-2000.webp'}>
      <img
        data-main=""
        width="1280"
        height="820"
        alt={alt(id, lang)}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        src={prefix + '-1280.webp'}
        sizes={sizes}
        srcSet={[640, 1280, 2000].map((w) => prefix + '-' + w + '.webp ' + w + 'w').join(', ')}
      />
      <span className="zoom">
        <Maximize2 size={18} />
        <span className="sr">{lang === 'ru' ? 'Увеличить' : 'Enlarge'}</span>
      </span>
    </a>
  )
}

function Arrows({ lang }: Local) {
  return (
    <>
      <button data-step="-1" aria-label={lang === 'ru' ? 'Предыдущий снимок' : 'Previous screenshot'}>
        <ChevronLeft />
      </button>
      <button data-step="1" aria-label={lang === 'ru' ? 'Следующий снимок' : 'Next screenshot'}>
        <ChevronRight />
      </button>
    </>
  )
}

function Hero({ lang }: Local) {
  const ru = lang === 'ru'
  const { latest: release } = feed
  return (
    <section id="home" className="hero">
      <picture className="orbit">
        {festive && <source srcSet={base + 'sky/new-year.webp'} />}
        <source media="(max-width:760px)" srcSet={base + 'sky/orbit-960.webp'} />
        <img width="1904" height="826" alt="" src={base + 'sky/orbit-1904.webp'} fetchPriority="high" />
      </picture>
      {festive && <canvas className="snowfall" aria-hidden="true" />}
      <div className="wrap composition">
        <div className="intro">
          <a className="wallpaper-link" href="#wallpaper">
            <Snowflake size={18} aria-hidden="true" />
            {ru ? 'Наши обои для Wallpaper Engine' : 'Our wallpaper for Wallpaper Engine'}
            <ChevronRight size={17} aria-hidden="true" />
          </a>
          <h1>
            {ru ? 'Твои игры.' : 'Your games.'} <span>{ru ? 'Твоё пространство.' : 'Your space.'}</span>
          </h1>
          <p>
            {ru
              ? 'Соберите игры в одной библиотеке, настройте графику и проверьте производительность ПК. Локальные инструменты Windows доступны бесплатно и без входа.'
              : 'Keep your games in one library, tune graphics and check PC performance. Local tools are free on Windows and require no sign-in.'}
          </p>
          <div className="actions">
            <a
              className="btn primary"
              href={webSetup?.url || fallback}
              data-setup=""
              data-download={webSetup?.url ? 'setup' : 'page'}
              referrerPolicy="no-referrer"
            >
              <Download size={21} />
              {ru ? 'Скачать бесплатно' : 'Download for free'}
            </a>
            <a
              className="btn trailer"
              href={base + 'film/' + lang + '.mp4'}
              data-trailer=""
              aria-haspopup="dialog"
            >
              <Play size={17} fill="currentColor" />
              {ru ? 'Обзор версии 2.4' : 'Watch the 2.4 tour'}
            </a>
          </div>
          <div className="platform">
            <svg viewBox="0 0 16 16" aria-hidden="true" width="15" height="15" fill="currentColor">
              <path d="M0 0h7.4v7.4H0zM8.6 0H16v7.4H8.6zM0 8.6h7.4V16H0zM8.6 8.6H16V16H8.6z" />
            </svg>
            Windows 10 / 11 x64{' '}
            {release && (
              <>
                <i />
                <a href={pathFor(lang, 'updates')}>v{release.version}</a>
              </>
            )}
            {webSetup && (
              <>
                <i />
                {sizeText(lang, webSetup.size)}
              </>
            )}
          </div>
        </div>
        <div className="stage">
          <div className="perspective">
            <Frame
              lang={lang}
              id={slides[0]}
              sizes="(max-width: 930px) 94vw, (min-width: 1680px) 950px, 56vw"
              priority
            />
          </div>
          <div className="slider">
            <Arrows lang={lang} />
            <div className="dots">
              {slides.map((id, i) => (
                <button
                  key={id}
                  aria-label={name(id, lang)}
                  aria-pressed={i === 0}
                  data-slide={shot(id, lang)}
                  data-caption={alt(id, lang)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      {festive && (
        <button
          type="button"
          hidden
          data-snow=""
          aria-pressed="false"
          aria-label={ru ? 'Снегопад' : 'Snowfall'}
          title={ru ? 'Включить или выключить снег' : 'Toggle snowfall'}
        >
          <Snowflake size={19} aria-hidden="true" />
        </button>
      )}
    </section>
  )
}

function Wallpaper({ lang }: Local) {
  const ru = lang === 'ru'
  const title = ru ? 'Первый снег' : 'First Snow'
  const preview = ru ? 'Посмотреть обои в движении' : 'See the wallpaper in motion'
  const media = base + 'first-snow/preview'
  return (
    <section id="wallpaper" aria-labelledby="wallpaper-title">
      <div className="wrap section wallpaper-layout">
        <div className="wallpaper-copy">
          <div className="eyebrow">
            <Snowflake size={18} aria-hidden="true" /> Wallpaper Engine
          </div>
          <h2 id="wallpaper-title">{title}</h2>
          <p>
            {ru
              ? 'Мы выпустили живые обои PlaySpace. Включи любимый трек, и огни на ёлке замерцают в такт музыке. Под часами появятся название песни и обложка.'
              : 'Meet our live PlaySpace wallpaper. Play a favorite song and watch the tree lights pulse to the beat. The track title and cover art appear below the clock.'}
          </p>
          <a className="btn primary" href={wallpaperUrl} target="_blank" rel="noopener noreferrer">
            {ru ? 'Открыть в Steam' : 'Open in Steam'} <ArrowUpRight size={19} aria-hidden="true" />
          </a>
          <p className="wallpaper-note">
            {ru
              ? 'Нужен Wallpaper Engine. На странице обоев нажми «Подписаться».'
              : 'Requires Wallpaper Engine. Select Subscribe on the Steam Workshop page.'}
          </p>
        </div>
        <a
          className="wallpaper-preview reveal"
          href={media + '.mp4'}
          data-wallpaper-preview=""
          data-poster={media + '-1600.webp'}
          data-video-title={'PlaySpace — ' + title}
          aria-haspopup="dialog"
          aria-label={preview + (ru ? ' · 10 секунд' : ' · 10 seconds')}
        >
          <img
            src={media + '-800.webp'}
            srcSet={media + '-800.webp 800w, ' + media + '-1600.webp 1600w'}
            sizes="(max-width: 930px) 90vw, (min-width: 1680px) 890px, 51vw"
            width={1600}
            height={900}
            loading="lazy"
            alt={ru ? 'Санта над заснеженной деревней и ёлкой PlaySpace' : 'Santa over a snowy village and the PlaySpace tree'}
          />
          <span>
            <Play size={16} fill="currentColor" aria-hidden="true" />
            {ru ? 'Смотреть' : 'Watch'} <time dateTime="PT10S">0:10</time>
          </span>
        </a>
      </div>
    </section>
  )
}

function Features({ lang }: Local) {
  const icons = [Gamepad2, Wrench, Activity, Stethoscope, Palette, CloudDownload, HardDrive]
  const ru = lang === 'ru'
  return (
    <section id="features" className="wrap section">
      <h2 className="reveal">{ru ? 'Возможности PlaySpace' : 'Explore PlaySpace'}</h2>
      <div className="feature-layout">
        <div className="feature-list">
          {product[lang].features.map(({ id, title, body, points }, i) => {
            const Icon = icons[i]
            const scene = id === 'atmosphere' ? 'winter' : id
            return (
              <details
                key={id}
                name="features"
                open={i === 0}
                data-feature={shot(scene, lang)}
                data-caption={alt(scene, lang)}
              >
                <summary>
                  <Icon size={22} />
                  {title}
                  <Plus size={19} />
                </summary>
                <div className="feature-info">
                  <p>{body}</p>
                  <ul>
                    {points.map((p) => (
                      <li key={p}>
                        <Check size={16} />
                        {p}
                      </li>
                    ))}
                  </ul>
                  {id === 'saves' && (
                    <a
                      data-zoom="single"
                      className="textlink"
                      data-caption={alt('graphics', lang)}
                      href={shot('graphics', lang) + '-2000.webp'}
                    >
                      {name('graphics', lang)} <Maximize2 size={15} />
                    </a>
                  )}
                  <div className="inset">
                    <Frame lang={lang} id={scene} sizes="94vw" />
                  </div>
                </div>
              </details>
            )
          })}
        </div>
        <div className="preview reveal">
          <Frame lang={lang} id="library" sizes="(min-width:1680px) 885px, 54vw" />
        </div>
      </div>
    </section>
  )
}

function Themes({ lang }: Local) {
  const icons = [Moon, Flower2, Sun, Leaf, Snowflake, TreePine]
  const ru = lang === 'ru'
  return (
    <section id="themes" data-active={activeTheme}>
      <img
        className="landscape"
        src={base + 'sky/' + activeTheme + '.webp'}
        alt=""
        loading="lazy"
        width="1920"
        height="1080"
      />
      <div className="glow" />
      <div className="motif" aria-hidden="true">
        {icons.map((Icon, i) => (
          <Icon key={i} size={38} />
        ))}
      </div>
      <div className="wrap section">
        <div className="eyebrow">PlaySpace Atmosphere</div>
        <h2>{ru ? 'Смена сезонов' : 'Through the seasons'}</h2>
        <p>
          {ru
            ? 'Выберите любимую тему или доверьте смену оформления календарю лаунчера.'
            : 'Choose your favorite look or let the launcher follow the seasons.'}
        </p>
        <div className="switch" role="group" aria-label={ru ? 'Оформление' : 'Theme'}>
          {themes.map((id, i) => {
            const Icon = icons[i],
              sky = id === 'library' ? 'space' : id
            return (
              <button
                key={id}
                data-theme-choice={sky}
                data-image={shot(id, lang)}
                data-caption={alt(id, lang)}
                data-sky={base + 'sky/' + sky + '.webp'}
                aria-pressed={id === activeTheme}
              >
                <Icon size={17} />
                {id === 'library' ? (ru ? 'Стандартная' : 'Default') : name(id, lang)}
              </button>
            )
          })}
        </div>
        <div className="theme-stage reveal">
          <Frame lang={lang} id={activeTheme} sizes="(min-width: 1120px) 960px, 93vw" />
        </div>
      </div>
    </section>
  )
}

function Gallery({ lang }: Local) {
  const ru = lang === 'ru'
  return (
    <section id="gallery" className="wrap section">
      <h2 className="reveal">{ru ? 'Галерея' : 'Gallery'}</h2>
      <div className="grid">
        {gallery.map((id) => (
          <figure key={id} className="reveal">
            <Frame
              lang={lang}
              id={id}
              group="gallery"
              sizes="(max-width: 560px) 90vw, (max-width: 1080px) 44vw, (min-width: 1680px) 360px, 22vw"
            />
            <figcaption>
              {id === 'new-year' ? (ru ? 'Сезонные темы' : 'Seasonal themes') : name(id, lang)}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Roadmap({ lang }: Local) {
  const ru = lang === 'ru'
  return (
    <section id="roadmap" className="wrap section">
      <div className="row-title">
        <h2>Roadmap</h2>
        <a className="textlink" href={docs + 'ROADMAP.md'}>
          {ru ? 'Планы на GitHub' : 'View on GitHub'} <ArrowUpRight size={17} />
        </a>
      </div>
      <ol>
        {[
          ['2.4', 'Performance & Doctor'],
          ['2.5', ru ? 'Игровые инструменты' : 'Game tools'],
          ['2.6', 'Workshop Expansion'],
          ['2.7', 'Cloud & Connect'],
          ['3.0', 'Ecosystem'],
        ].map(([version, title], i) => (
          <li key={version}>
            <strong>{version}</strong>
            <span>{title}</span>
            <small>
              {(!i || (i === 1 && feed.releases.some(v => v.version === '2.5.0'))) ? (
                <>
                  <CircleCheck size={16} />
                  {ru ? 'Выпущено' : 'Released'}
                </>
              ) : ru ? (
                'В планах'
              ) : (
                'Planned'
              )}
            </small>
          </li>
        ))}
      </ol>
      <a className="textlink" href={pathFor(lang, 'updates')}>
        {ru ? 'История обновлений' : 'Release history'} <ChevronRight size={18} />
      </a>
    </section>
  )
}

function Modals({ lang }: Local) {
  const ru = lang === 'ru'
  const close = (
    <button data-close="" aria-label={ru ? 'Закрыть' : 'Close'}>
      <X />
    </button>
  )
  return (
    <>
      <dialog id="lightbox" aria-label={ru ? 'Снимок экрана' : 'Screenshot'}>
        <div className="viewer">
          {close}
          <img alt="" />
          <div>
            <Arrows lang={lang} />
            <span aria-live="polite" />
          </div>
        </div>
      </dialog>
      <dialog id="cinema" aria-label={ru ? 'Обзор PlaySpace 2.4' : 'PlaySpace 2.4 overview'}>
        <div className="player">
          {close}
          <video
            preload="none"
            controls
            playsInline
            aria-label="PlaySpace — Enter Your Space"
            data-poster={base + 'film/poster.webp'}
          />
        </div>
      </dialog>
    </>
  )
}

export function Home({ lang }: Local) {
  return (
    <>
      <Hero lang={lang} />
      <aside className="wrap community-note" aria-labelledby="community-news">
        <img src={base + 'logo-96.png'} alt="" width="50" height="50" />
        <div>
          <h2 id="community-news">{lang === 'ru' ? 'PlaySpace Community — скоро открытие' : 'PlaySpace Community — coming soon'}</h2>
          <p>{lang === 'ru'
            ? 'Мы готовим серверы. Вход, профили, друзья и сообщения временно недоступны. Библиотека и мастерская работают без аккаунта PlaySpace.'
            : 'We’re preparing our servers. Sign-in, profiles, friends and messages are temporarily unavailable. The library and Workshop work without a PlaySpace account.'}</p>
        </div>
        <a className="textlink" href={pathFor(lang,'community-plus')}>
          {lang === 'ru' ? 'Подробнее' : 'Learn more'} <ArrowUpRight size={17} />
        </a>
      </aside>
      <Wallpaper lang={lang} />
      <Features lang={lang} />
      <Themes lang={lang} />
      <Gallery lang={lang} />
      <Roadmap lang={lang} />
      <Modals lang={lang} />
    </>
  )
}
