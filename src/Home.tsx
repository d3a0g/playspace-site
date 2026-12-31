import {
  Activity, Flower2, Leaf, Sun, TreePine, Moon, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Download,
  Gamepad2, GalleryHorizontal, HardDrive, Maximize2, Palette, Play, Snowflake, Stethoscope, Wrench, X, SlidersHorizontal,
} from 'lucide-react'
import { base, docs, fallback, pathFor, sizeText, festive, wallpaperUrl, type Lang } from './site'
import feed, { webSetup } from './feed'
import { product } from './product'

type Local = { lang: Lang }
const gallery = [
  ['library', 'Игровая библиотека', 'Game library'],
  ['list', 'Список игр', 'List view'],
  ['guide', 'Знакомство с PlaySpace', 'Getting started'],
  ['doctor', 'Диагностика', 'Diagnostics'],
  ['atmosphere', 'Оформление', 'Appearance'],
  ['privacy', 'Конфиденциальность', 'Privacy'],
  ['news', 'Новое в 2.5.0', 'New in 2.5.0'],
  ['community', 'Community · Скоро открытие', 'Community · Coming soon'],
] as const
type Shot = typeof gallery[number]
const url = (lang:Lang, item:Shot) => base + 'stable-250/' + lang + '-' + item[0] + '.webp'
const name = (lang:Lang, item:Shot) => item[lang === 'ru' ? 1 : 2]

function Frame({ lang, item, hero = false }: Local & { item: Shot; hero?: boolean }) {
  const title = name(lang, item)
  return <a className="frame" data-zoom={hero ? 'single' : 'gallery'}
    href={url(lang,item)} aria-haspopup="dialog">
    <img alt={'PlaySpace 2.5.0 · ' + title} width="1440"
      height={['library','list','community'].includes(item[0]) ? 922 : 940}
      loading={hero && item[0] === 'library' ? 'eager' : 'lazy'} fetchPriority={hero && item[0] === 'library' ? 'high' : undefined} src={url(lang,item)} />
    <span className="zoom"><Maximize2 size={18} /><span className="sr">{lang==='ru'?'Увеличить':'Enlarge'}</span></span>
  </a>
}
function Arrows({ lang }: Local) {
  return <>
    <button data-step="-1" aria-label={lang === 'ru' ? 'Предыдущий снимок' : 'Previous screenshot'}><ChevronLeft /></button>
    <button data-step="1" aria-label={lang === 'ru' ? 'Следующий снимок' : 'Next screenshot'}><ChevronRight /></button>
  </>
}

function Hero({lang}:Local) {
  const ru=lang==='ru'
  const { latest: release } = feed
  return <section id="home" className="hero launch">
    <img className="night" width="1920" height="1080" alt="" src={base+'stable-250/night.webp'} fetchPriority="high"/>
    {festive && <canvas className="snowfall" aria-hidden="true" />}
    <div className="wrap">
      <div className="intro">
        <a className="version-link" href={pathFor(lang,'updates')}>
          <span><i/>Stable {release?.version}</span>{ru?'Что нового':'What’s new'} <ChevronRight size={16}/>
        </a>
        <h1>{ru?'Твои игры.':'Your games.'} <span>{ru?'Твой PlaySpace.':'Your PlaySpace.'}</span></h1>
        <p>{ru?'Запускайте игры из разных магазинов, управляйте модами и настраивайте графику в одном лаунчере для Windows.':'Launch games from different stores, manage mods and fine-tune your graphics in one Windows launcher.'}</p>
        <div className="actions">
          <a className="btn primary" href={webSetup?.url || fallback} data-setup="" data-download={webSetup?.url?'setup':'page'} referrerPolicy="no-referrer">
            <Download size={21}/>{ru?'Скачать':'Download'}<span className="free-label">{ru?'бесплатно':'for free'}</span>
          </a>
          <a className="btn tour" data-tour="" href="#gallery" aria-haspopup="dialog">
            <GalleryHorizontal size={18}/>{ru?'Обзор 2.5.0':'Explore 2.5.0'}
          </a>
        </div>
        <div className="platform">
          <svg viewBox="0 0 16 16" aria-hidden="true" width="14" height="14" fill="currentColor"><path d="M0 0h7.4v7.4H0zM8.6 0H16v7.4H8.6zM0 8.6h7.4V16H0zM8.6 8.6H16V16H8.6z" /></svg>
          Windows 10 / 11 x64 {webSetup && <><i/>{sizeText(lang,webSetup.size)}</>} <i/>
          <a href={pathFor(lang,'download')}>{ru?'Версия ZIP':'Portable ZIP'} <ArrowRight size={14}/></a>
        </div>
      </div>
      <figure className="showcase">
        <Frame lang={lang} item={gallery[0]} hero/>
        <figcaption>{ru?'PlaySpace 2.5.0 · Пример игровой библиотеки':'PlaySpace 2.5.0 · Sample game library'}</figcaption>
      </figure>
    </div>
    {festive && <button type="button" hidden data-snow="" aria-pressed="false" aria-label={ru?'Снегопад':'Snowfall'} title={ru?'Включить или выключить снег':'Toggle snowfall'}><Snowflake size={19}/></button>}
  </section>
}

function Features({lang}:Local){
 const ru=lang==='ru'
 const icons=[Gamepad2,Wrench,Activity,Stethoscope,Palette,SlidersHorizontal,HardDrive]
 return <section className="wrap section feature-release" id="features">
   <div className="eyebrow">{ru?'Возможности':'Features'}</div>
   <h2>{ru?'От установки до запуска':'From setup to play'}</h2>
   <div className="tools-grid">{product[lang].features.map(({title,id,body},i)=>{
      const Icon=icons[i]
      return <article key={id}><Icon size={28}/><h3>{title}</h3><p>{body}</p></article>
   })}</div>
 </section>
}
const themes = ['library','spring','summer','autumn','winter','new-year'] as const
const labels = {
  library:['Классика','Classic'], spring:['Весна','Spring'], summer:['Лето','Summer'],
  autumn:['Осень','Autumn'],winter:['Зима','Winter'],'new-year':['Новый год','New Year'],
}
const activeTheme = festive ? 'new-year' : 'winter'
const sceneUrl=(lang:Lang,id:string)=>base+'stable-250/'+lang+'-'+id+'.webp'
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
                data-image={sceneUrl(lang,id)}
                data-caption={labels[id][ru?0:1]}
                data-sky={base + 'sky/' + sky + '.webp'}
                aria-pressed={id === activeTheme}
              >
                <Icon size={17} />
                {labels[id][ru?0:1]}
              </button>
            )
          })}
        </div>
        <div className="theme-stage reveal">
          <a className="frame" href={sceneUrl(lang,activeTheme)} data-zoom="single" aria-haspopup="dialog">
            <img data-main="" src={sceneUrl(lang,activeTheme)} width="1440" height="922" loading="lazy"
              alt={'PlaySpace Atmosphere · '+labels[activeTheme][ru?0:1]}/>
            <span className="zoom"><Maximize2 size={18}/></span>
          </a>
        </div>
      </div>
    </section>
  )
}

function Gallery({ lang }: Local) {
 const ru=lang==='ru'
 return <section id="gallery" className="wrap section gallery-release">
   <div className="eyebrow">Stable 2.5.0</div>
   <h2>{ru?'Внутри PlaySpace':'Inside PlaySpace'}</h2>
   <p>{ru?'Откройте любой снимок, чтобы рассмотреть интерфейс. В библиотеке показаны демонстрационные игры.':'Open any screenshot to inspect the interface. The library uses sample games.'}</p>
   <div className="grid">{gallery.map(item=><figure key={item[0]}>
     <Frame lang={lang} item={item}/><figcaption>{name(lang,item)}</figcaption>
   </figure>)}</div>
 </section>
}
function Start({lang}:Local) {
 const ru=lang==='ru'
 return <section id="roadmap" className="wrap section first-run">
  <div>
   <div className="eyebrow">{ru?'Первый запуск':'Getting started'}</div>
   <h2>{ru?'Соберите библиотеку':'Build your library'}</h2>
   <ol>{(ru?[
    'Установите PlaySpace или распакуйте ZIP в отдельную папку.',
    'В библиотеке выберите «Найти игры на ПК». Если нужной игры нет, добавьте её EXE вручную.',
    'Отметьте любимые игры звёздочкой и запускайте их из избранного.',
   ]:[
    'Install PlaySpace or extract the ZIP into its own folder.',
    'Select “Find installed games” in the library. If a game is missing, add its EXE file manually.',
    'Star the games you play most and launch them from Favorites.',
   ]).map(t=><li key={t}>{t}</li>)}</ol>
   <a className="textlink" href={docs + '2.5.0/GUIDE_' + lang.toUpperCase() + '.md'}>{ru?'Руководство по PlaySpace 2.5.0':'PlaySpace 2.5.0 guide'} <ArrowUpRight size={18}/></a>
  </div>
  <Frame lang={lang} item={gallery[1]} hero/>
 </section>
}
function Community({lang}:Local) {
 const ru=lang==='ru'
 return <aside className="wrap community-release" aria-labelledby="community-news">
  <div>
    <div className="eyebrow">{ru?'В разработке':'In development'}</div>
    <h2 id="community-news">{ru?'PlaySpace Community — скоро открытие':'PlaySpace Community — coming soon'}</h2>
    <p>{ru?'Пока мы готовим серверы, вход и социальные функции недоступны. Библиотека и локальные инструменты уже работают без аккаунта.':'Sign-in and social features are unavailable while we prepare the servers. The library and local tools work without an account.'}</p>
    <a className="textlink" href={pathFor(lang,'community-plus')}>{ru?'Статус Community':'Community status'} <ArrowRight size={18}/></a>
  </div>
  <div className="plus-art" aria-hidden="true">{['abyss','aurora','black-ice'].map(frame=><img key={frame} src={base+'community-plus/'+frame+'.webp'} loading="lazy" width="512" height="512" alt="" />)}</div>
 </aside>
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
              ? 'Включите любимый трек, и огни на ёлке PlaySpace замерцают в такт музыке. Под часами появятся название песни и обложка.'
              : 'Meet our live PlaySpace wallpaper. Play a favorite song and watch the tree lights pulse to the beat. The track title and cover art appear below the clock.'}
          </p>
          <a className="btn primary" href={wallpaperUrl} target="_blank" rel="noopener noreferrer">
            {ru ? 'Открыть в Steam' : 'Open in Steam'} <ArrowUpRight size={19} aria-hidden="true" />
          </a>
          <p className="wallpaper-note">
            {ru
              ? 'Нужен Wallpaper Engine. На странице обоев нажмите «Подписаться».'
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
      <dialog id="cinema" aria-label={ru ? 'Обои «Первый снег»' : 'First Snow wallpaper'}>
        <div className="player">
          {close}
          <video
            preload="none"
            controls
            playsInline
            aria-label="PlaySpace · First Snow"
            data-poster={base + 'first-snow/preview-1600.webp'}
          />
        </div>
      </dialog>
    </>
  )
}

export function Home({ lang }: Local) {
  return <>
    <Hero lang={lang}/>
    <Features lang={lang}/>
    <Start lang={lang}/>
    <Themes lang={lang}/>
    <Gallery lang={lang}/>
    <Community lang={lang}/>
    <Wallpaper lang={lang}/>
    <Modals lang={lang}/>
  </>
}
