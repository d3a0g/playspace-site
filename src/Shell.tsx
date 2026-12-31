import {
  ArrowUpRight,
  ChevronDown,
  Download as DownloadIcon,
  Heart,
  Menu,
  MessageCircle,
  Search,
  Send,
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
    ['features', ru ? 'Возможности' : 'Features'],
    ['gallery', ru ? 'Галерея' : 'Gallery'],
    ['updates', ru ? 'Обновления' : 'Updates'],
    ['community-plus', 'Community'],
    ['support', ru ? 'Помощь' : 'Help'],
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
      <div><div className="eyebrow">{lang === 'ru' ? 'Помощь' : 'Help'}</div><h2>{lang === 'ru' ? 'Частые вопросы' : 'Frequently asked questions'}</h2></div>
      <div>
        <div className="filter-field" data-filter="#faq details" hidden>
          <Search size={18}/><input type="search" autoComplete="off" maxLength={70} placeholder={lang==='ru'?'Поиск по вопросам и ответам':'Search questions and answers'} aria-label={lang==='ru'?'Поиск по вопросам':'Search FAQ'}/>
          <output aria-live="polite"/>
        </div>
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
              ? 'Следите за новостями в Telegram. Об ошибках можно сообщить на GitHub.'
              : 'Follow our news on Telegram. Report issues on GitHub.'}
          </p>
          <div className="actions">
            <a className="btn primary" href="https://t.me/LauncherPlaySpace">
              <MessageCircle size={19} />
              {ru ? 'Следить за новостями' : 'Follow updates'}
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
              ? 'Библиотека и локальные инструменты бесплатны. Поддержка проекта добровольна и не открывает доступ к Community.'
              : 'The library and local tools are free. Voluntary contributions do not grant Community access.'}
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
  const policy = docs + 'PRIVACY.md'
  return (
    <footer>
      <div className="wrap footer-grid">
        <div><Brand lang={lang}/><p>{ru?'Игровой лаунчер для Windows':'Game launcher for Windows'}</p></div>
        <div><strong>{ru?'Приложение':'Application'}</strong>
          <a href={pathFor(lang,'download')} data-download="page">{ru?'Скачать':'Download'}</a>
          <a href={pathFor(lang,'updates')}>{ru?'История версий':'Release history'}</a>
          <a href={pathFor(lang)+'#wallpaper'}>Wallpaper Engine</a>
          <a href={pathFor(lang,'community-plus')}>Community</a>
        </div>
        <div><strong>{ru?'Ресурсы':'Resources'}</strong>
          <a href={docs + '2.5.0/GUIDE_' + lang.toUpperCase() + '.md'}>{ru?'Руководство 2.5.0':'2.5.0 guide'}</a>
          <a href={docs+'README.md'}>{ru?'Документация':'Documentation'}</a>
          <a href={repo}>GitHub</a>
          <a href="https://t.me/LauncherPlaySpace"><Send size={14}/> Telegram</a>
          <a href={docs+'legal/README.md'}>{ru?'Добровольная поддержка':'Voluntary support'}</a>
        </div>
        <div><strong>{ru?'Документы':'Documents'}</strong>
          <a href={policy}>{ru?'Данные PlaySpace':'PlaySpace data'}</a>
          <a href={repo+'/blob/main/LICENSE'}>{ru?'Лицензия MIT':'MIT license'}</a>
          <a href={pathFor(lang,'community-plus/offer')}>{ru?'Оферта Plus':'Plus offer'}</a>
          <a href={pathFor(lang,'community-plus/privacy')}>{ru?'Данные Plus':'Plus privacy'}</a>
          <a href={pathFor(lang,'community-plus/archive')}>{ru?'Архив документов':'Document archive'}</a>
        </div>
      </div>
    </footer>
  )
}
