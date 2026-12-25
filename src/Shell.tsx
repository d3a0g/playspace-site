import {
  ArrowUpRight,
  ChevronDown,
  Download as DownloadIcon,
  Heart,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react'
import { base, pathFor, docs, repo, festive, type Lang, type Page } from './site'
import { Garland } from './Garland'
import { product } from './product'

type Local = { lang: Lang }
export function Brand({ lang }: Local) {
  return (
    <a className="brand" href={pathFor(lang)}>
      <img alt="" width="44" height="44" src={base + 'logo-96.png'} />
      PlaySpace
    </a>
  )
}

export function Header({ lang, page }: Local & { page: Page }) {
  const ru = lang === 'ru',
    home = pathFor(lang)
  const items = [
    ['home', ru ? 'Главная' : 'Home'],
    ['wallpaper', ru ? 'Обои' : 'Wallpaper'],
    ['features', ru ? 'Возможности' : 'Features'],
    ['gallery', ru ? 'Галерея' : 'Gallery'],
    ['updates', ru ? 'Обновления' : 'Updates'],
    ['community-plus', 'Community Plus'],
    ['roadmap', 'Roadmap'],
    ['support', ru ? 'Поддержка' : 'Support'],
  ]
  return (
    <>
      <a href="#main" className="skip">
        {ru ? 'Перейти к содержимому' : 'Skip to content'}
      </a>
      <header>
        <div className="wrap bar">
          <Brand lang={lang} />
          <nav id="nav" aria-label={ru ? 'Основная навигация' : 'Main navigation'}>
            {items.map(([id, text]) => (
              <a
                key={id}
                href={id === 'updates' || id === 'community-plus' ? pathFor(lang, id) : pathFor(lang) + '#' + id}
                data-section={id}
                aria-current={page === id ? 'page' : undefined}
              >
                {text}
              </a>
            ))}
          </nav>
          <div className="tools">
            <div className="locale">
              <a
                lang="ru"
                hrefLang="ru"
                aria-label="RU — Русский"
                aria-current={ru ? 'true' : undefined}
                href={pathFor('ru', page)}
              >
                RU
              </a>
              <span aria-hidden="true">/</span>
              <a
                lang="en"
                hrefLang="en"
                aria-label="EN — English"
                aria-current={!ru ? 'true' : undefined}
                href={pathFor('en', page)}
              >
                EN
              </a>
            </div>
            <a
              className="btn primary compact"
              href={pathFor(lang, 'download')}
              data-download="page"
              aria-current={page === 'download' ? 'page' : undefined}
            >
              <DownloadIcon size={17} />
              {ru ? 'Скачать' : 'Download'}
            </a>
            <button
              id="menu-toggle"
              aria-label={ru ? 'Меню' : 'Menu'}
              aria-controls="nav"
              aria-expanded="false"
            >
              <Menu />
              <X />
            </button>
          </div>
        </div>
        {festive && <Garland lang={lang} />}
      </header>
    </>
  )
}

export function FAQ({ lang }: Local) {
  return (
    <section className="wrap section faq" id="faq">
      <h2>{lang === 'ru' ? 'Частые вопросы' : 'Frequently asked questions'}</h2>
      <div>
        {product[lang].faq.map(({ q, a }) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={20} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function Support({ lang }: Local) {
  const ru = lang === 'ru'
  return (
    <section id="support">
      <div className="wrap support">
        <div>
          <h2>{ru ? 'Нужна помощь?' : 'Need help?'}</h2>
          <p>
            {ru
              ? 'Задайте вопрос в Telegram или сообщите об ошибке на GitHub.'
              : 'Ask a question on Telegram or report a bug on GitHub.'}
          </p>
          <div className="actions">
            <a className="btn primary" href="https://t.me/PlaySpaceSupport_bot">
              <MessageCircle size={19} />
              {ru ? 'Написать в поддержку' : 'Contact support'}
            </a>
            <a className="btn" href={repo + '/issues'}>
              GitHub Issues <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="voluntary">
          <Heart size={26} />
          <p>
            {ru
              ? 'PlaySpace полностью бесплатен. Если вам нравится лаунчер, вы можете добровольно поддержать его развитие через Robokassa.'
              : 'PlaySpace is completely free. If you enjoy the launcher, you can make a voluntary contribution through Robokassa to support development.'}
          </p>
          <a className="textlink" href={docs + 'support/README.md' + (ru ? '' : '#in-english')}>
            {ru ? 'Поддержать проект' : 'Support the project'} <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Footer({ lang }: Local) {
  const ru = lang === 'ru'
  const policy = docs + '2.4.1/PRIVACY_POLICY_' + lang.toUpperCase() + '.md'
  return (
    <footer>
      <div className="wrap bottom">
        <Brand lang={lang} />
        <a href={docs + 'README.md'}>{ru ? 'Документация' : 'Documentation'}</a>
        <a href={docs + 'legal/README.md'}>{ru ? 'Добровольная поддержка' : 'Voluntary support'}</a>
        <a href={pathFor(lang, 'community-plus/offer')}>{ru ? 'Оферта Plus' : 'Plus offer'}</a>
        <a href={pathFor(lang, 'community-plus/privacy')}>{ru ? 'Данные Plus' : 'Plus privacy'}</a>
        <a href={policy}>{ru ? 'Конфиденциальность' : 'Privacy'}</a>
        <a href={repo}>GitHub</a>
        <a href="https://t.me/LauncherPlaySpace">
          <Send size={16} />
          Telegram
        </a>
        <button id="privacy-open" aria-controls="site-privacy" aria-expanded="false" hidden>
          <ShieldCheck size={16} aria-hidden="true" />
          {ru ? 'Статистика сайта' : 'Site analytics'}
        </button>
        <a href={pathFor(lang, 'download')} data-download="page" className="textlink">
          {ru ? 'Скачать' : 'Download'} <DownloadIcon size={16} />
        </a>
      </div>
      <aside id="site-privacy" aria-labelledby="privacy-title" aria-describedby="privacy-description" hidden>
        <div className="privacy-heading">
          <ShieldCheck size={22} aria-hidden="true" />
          <h2 id="privacy-title">{ru ? 'Статистика сайта' : 'Site analytics'}</h2>
          <button id="privacy-close" aria-label={ru ? 'Закрыть' : 'Close'}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <p id="privacy-description">
          {ru
            ? 'Разрешите PlaySpace считать посещения сайта и нажатия на кнопки загрузки? Это поможет понять, откуда о нас узнают.'
            : 'May PlaySpace count visits and clicks on download buttons? This helps us understand how people find us.'}
        </p>
        <details>
          <summary>
            {ru ? 'Какие данные отправляются' : 'What data is sent'}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>
            {ru
              ? 'С вашего разрешения сайт отправляет только тип действия, категорию источника и код кампании на сервер PlaySpace. Адреса страниц и идентификаторы посетителей не передаются. Сервер не сохраняет IP в базе статистики.'
              : 'With your permission the site sends only the action type, source category and campaign code to PlaySpace. No page addresses or visitor IDs are sent. The analytics database does not store IP addresses.'}
          </p>
          <p>
            {ru
              ? 'Сайт хранит выбор в браузере, а категории перехода — во вкладке. Измените решение внизу страницы. Отказ не влияет на скачивание. У лаунчера отдельные настройки.'
              : 'Your browser saves this choice and keeps the categories in this tab. You can change your choice in the footer. Downloads always work. The launcher has separate settings.'}
          </p>
          <p>
            {ru
              ? 'Сводные счётчики хранятся до 24 месяцев. Отдельное посещение из них выделить нельзя.'
              : 'We keep aggregate counts for up to 24 months. Individual visits cannot be singled out.'}
          </p>
          <p className="privacy-links">
            <a href={policy} target="_blank" rel="noopener noreferrer">
              {ru ? 'Политика конфиденциальности' : 'Privacy policy'} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a href="https://t.me/PlaySpaceSupport_bot" target="_blank" rel="noopener noreferrer">
              {ru ? 'Задать вопрос' : 'Contact support'} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </p>
        </details>
        <div className="privacy-choices">
          <button className="btn compact" id="privacy-accept">{ru ? 'Разрешить' : 'Allow'}</button>
          <button className="btn compact" id="privacy-reject">{ru ? 'Отказаться' : 'Decline'}</button>
        </div>
      </aside>
    </footer>
  )
}
