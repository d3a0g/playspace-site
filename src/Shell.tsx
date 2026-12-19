import {
  ArrowUpRight,
  ChevronDown,
  Download as DownloadIcon,
  Heart,
  Menu,
  MessageCircle,
  Send,
  X,
} from 'lucide-react'
import { base, pathFor, docs, repo, type Lang, type Page } from './site'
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
    ['features', ru ? 'Возможности' : 'Features'],
    ['gallery', ru ? 'Галерея' : 'Gallery'],
    ['updates', ru ? 'Обновления' : 'Updates'],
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
                href={id === 'updates' ? pathFor(lang, 'updates') : home + '#' + id}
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
  return (
    <footer>
      <div className="wrap bottom">
        <Brand lang={lang} />
        <a href={docs + 'README.md'}>{ru ? 'Документация' : 'Documentation'}</a>
        <a href={docs + 'legal/README.md'}>{ru ? 'Правовая информация' : 'Legal'}</a>
        <a href={repo}>GitHub</a>
        <a href="https://t.me/LauncherPlaySpace">
          <Send size={16} />
          Telegram
        </a>
        <a href={pathFor(lang, 'download')} className="textlink">
          {ru ? 'Скачать' : 'Download'} <DownloadIcon size={16} />
        </a>
      </div>
    </footer>
  )
}
