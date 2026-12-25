import { ArrowDownToLine, ArrowRight, ChevronDown, Frame, Trophy, UserRound } from 'lucide-react'
import { Orbit } from './Secondary'
import { Rates, Billing } from './PlusDocumentsV1'
import { LegalLinks } from './PlusLegal'
import { base, pathFor, type Lang } from './site'

const icons = [UserRound, Trophy, Frame]
const frames = [
  { art: 'abyss', ru: 'Бездна', en: 'Abyss' },
  { art: 'aurora', ru: 'Сияние', en: 'Aurora' },
  { art: 'black-ice', ru: 'Чёрный лёд', en: 'Black Ice' },
] as const

const copy = {
  ru: {
    lead: 'Дополнительные настройки профиля на срок от одного до двенадцати месяцев. Основные возможности PlaySpace остаются бесплатными.',
    status: 'Подписка пока недоступна.',
    download: 'Скачать бесплатный PlaySpace',
    explore: 'Тарифы и условия',
    artwork: 'Примеры коллекционных рамок PlaySpace',
    features: 'Что готовится',
    items: [
      ['Оформление профиля', 'Подберите баннер, рамку и витрину достижений. Предпросмотр помогает увидеть изменения до сохранения.'],
      ['Достижения', 'Следите за прогрессом и выбирайте, какие достижения показывать в профиле. Достижения связаны с действиями в PlaySpace.'],
      ['Коллекционные рамки', 'Собирайте рамки из разных серий. В профиле можно менять выбранную рамку по мере пополнения коллекции.'],
    ],
    faq: 'О подписке',
    questions: [
      ['Нужна ли подписка для использования PlaySpace?', 'Библиотека, запуск игр и основные инструменты PlaySpace остаются бесплатными. Подписка планируется как дополнительная возможность оформления профиля.'],
      ['Можно ли оформить подписку сейчас?', 'Оформление подписки пока закрыто. Новости о запуске появятся в обновлениях проекта.'],
      ['Даёт ли добровольный перевод доступ к Plus?', 'Добровольные переводы помогают развитию PlaySpace. Статус Community Plus оформляется отдельно после запуска.'],
    ],
    updates: 'Читать обновления PlaySpace',
  },
  en: {
    lead: 'Extra profile customization for one to twelve months. Core PlaySpace features remain free.',
    status: 'Subscriptions are not available yet.',
    download: 'Download free PlaySpace',
    explore: 'Prices and terms',
    artwork: 'Examples of PlaySpace collectible frames',
    features: 'What’s coming',
    items: [
      ['Profile customization', 'Choose a banner, a frame and an achievement showcase. Preview your changes before saving.'],
      ['Achievements', 'Track your progress and choose which achievements to show on your profile. Achievements reflect your activity in PlaySpace.'],
      ['Collectible frames', 'Collect frames from different series. Change the frame on your profile as your collection grows.'],
    ],
    faq: 'About the subscription',
    questions: [
      ['Do I need a subscription to use PlaySpace?', 'The library, game launcher and core PlaySpace tools remain free. The subscription will add more ways to customize your profile.'],
      ['Can I subscribe now?', 'Subscriptions are currently closed. Launch news will appear in the project updates.'],
      ['Does a voluntary contribution give me access to Plus?', 'Voluntary contributions support PlaySpace development. Community Plus will be available separately after launch.'],
    ],
    updates: 'Read PlaySpace updates',
  },
}

export function CommunityPlus({ lang }: { lang: Lang }) {
  const info = copy[lang]
  return (
    <>
      <section className="ps-sub-hero plus-hero">
        <Orbit />
        <div className="wrap plus-intro">
          <div>
            <h1>PlaySpace <span>Community Plus</span></h1>
            <p className="ps-sub-lead">{info.lead}</p>
            <p className="plus-status">{info.status}</p>
            <div className="ps-sub-actions">
              <a className="btn primary" href={pathFor(lang, 'download')} data-download="page">
                <ArrowDownToLine size={20} aria-hidden="true" />
                {info.download}
              </a>
              <a className="btn" href="#plus-rates">
                {info.explore}
                <ArrowRight size={18} aria-hidden="true" />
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
            <figcaption>{info.artwork}</figcaption>
          </figure>
        </div>
      </section>
      <section className="wrap ps-sub-install plus-rates" id="plus-rates">
        <div>
          <h2>{lang === 'ru' ? 'Тарифы и условия' : 'Prices and terms'}</h2>
          <Billing lang={lang} />
        </div>
        <div>
          <Rates lang={lang} />
          <p>{lang === 'ru' ? 'Срок указан в календарных месяцах. Итоговая сумма с учётом скидки видна до оплаты в приложении.' : 'Periods are in calendar months. The app shows the final price after any discount before payment.'}</p>
          <LegalLinks lang={lang} />
        </div>
      </section>
      <section className="wrap ps-sub-install plus-features" id="plus-features">
        <h2>{info.features}</h2>
        <div className="ps-sub-guide">
          {info.items.map(([title, detail], i) => {
            const Icon = icons[i]
            return (
              <div className="plus-feature" key={title}>
                <Icon size={28} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      <section className="wrap section faq plus-faq">
        <h2>{info.faq}</h2>
        <div>
          {info.questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
          <a className="textlink" href={pathFor(lang, 'updates')}>
            {info.updates} <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  )
}
