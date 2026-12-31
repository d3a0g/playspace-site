import { ArrowDownToLine, Send } from 'lucide-react'
import { Orbit } from './Secondary'
import { LegalLinks } from './PlusLegal'
import { base, pathFor, type Lang } from './site'

const frames = [
  { art: 'abyss', ru: 'Бездна', en: 'Abyss' },
  { art: 'aurora', ru: 'Сияние', en: 'Aurora' },
  { art: 'black-ice', ru: 'Чёрный лёд', en: 'Black Ice' },
] as const

export function CommunityPlus({ lang }: { lang: Lang }) {
  const ru = lang === 'ru'
  return (
    <>
      <section className="ps-sub-hero plus-hero">
        <Orbit />
        <div className="wrap plus-intro">
          <div>
            <h1>PlaySpace <span>Community</span></h1>
            <p className="plus-status">{ru ? 'Временно недоступно' : 'Temporarily unavailable'}</p>
            <p className="ps-sub-lead">{ru
              ? 'Мы завершаем подготовку серверной инфраструктуры PlaySpace Community. Авторизация и социальные функции временно недоступны.'
              : 'We’re finishing preparations for the PlaySpace Community servers. Sign-in and social features are temporarily unavailable.'}</p>
            <p>{ru
              ? 'Скоро вы сможете создавать профили, общаться с друзьями, получать достижения и коллекционные награды.'
              : 'Soon you’ll be able to create a profile, chat with friends, earn achievements and collect rewards.'}</p>
            <p>{ru ? 'Спасибо за ожидание!' : 'Thanks for your patience!'}</p>
            <div className="ps-sub-actions">
              <a className="btn primary" href="https://t.me/LauncherPlaySpace" referrerPolicy="no-referrer">
                <Send size={18} aria-hidden="true" />
                {ru ? 'Следить за новостями' : 'Follow updates'}
              </a>
              <a className="btn" href={pathFor(lang, 'download')} data-download="page">
                <ArrowDownToLine size={18} aria-hidden="true" />
                {ru ? 'Скачать PlaySpace' : 'Download PlaySpace'}
              </a>
            </div>
          </div>
          <figure className="plus-figure">
            <div className="plus-art">
              {frames.map(frame => (
                <img
                  src={base + 'community-plus/' + frame.art + '.webp'}
                  key={frame.art}
                  alt={frame[lang]}
                  width="512"
                  height="512"
                  decoding="async"
                />
              ))}
            </div>
            <figcaption>{ru ? 'Коллекционные рамки · Скоро открытие' : 'Collectible frames · Coming soon'}</figcaption>
          </figure>
        </div>
      </section>
      <section id="plus-rates" className="wrap ps-sub-install plus-rates">
        <div>
          <h2>{ru ? 'Документы Community Plus' : 'Community Plus documents'}</h2>
          <p>{ru ? 'Продажи закрыты. Оформить подписку или создать заказ сейчас нельзя.' : 'Sales are closed. Subscriptions and new orders are unavailable.'}</p>
        </div>
        <div><LegalLinks lang={lang} /></div>
      </section>
    </>
  )
}
