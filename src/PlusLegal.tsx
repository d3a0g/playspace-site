import { dateText, pathFor, type Lang, type Page } from './site'
import { release, version } from './legal'
import { Billing, Email, OfferV1, Rates } from './PlusDocumentsV1'
import { PrivacyV1 } from './PlusPrivacyV1'

const archive = 'community-plus/archive/community-plus-npd-v1'
const links = {
  'community-plus/terms': ['Условия подписки', 'Subscription terms'],
  'community-plus/offer': ['Публичная оферта', 'Public offer'],
  'community-plus/privacy': ['Политика обработки персональных данных', 'Privacy policy'],
  'community-plus/archive': ['Архив документов', 'Document archive'],
  'community-plus/history': ['История изменений', 'Change history'],
  [archive]: ['Архивная редакция', 'Archived edition'],
}
type LegalPage = keyof typeof links
type Local = { lang: Lang }

export function LegalLinks({ lang, page }: Local & { page?: LegalPage }) {
  const ru = lang === 'ru'
  return <nav className="plus-links" aria-label={ru ? 'Документы Community Plus' : 'Community Plus documents'}>
    {(Object.keys(links) as LegalPage[]).filter(key => key !== archive && key !== page).map(key =>
      <a key={key} href={pathFor(lang, key)}>{links[key][ru ? 0 : 1]}</a>
    )}
  </nav>
}

function Summary({ lang }: Local) {
  const ru = lang === 'ru'
  return <>
    <h2>{ru ? 'Возможности и стоимость' : 'Features and pricing'}</h2>
    <p>{ru
      ? 'Community Plus открывает дополнительные рамки, фоны, эффекты и настройки витрины профиля. Для отдельных наград действуют условия из карточек предметов. Основные функции PlaySpace бесплатны. Добровольная поддержка проекта не даёт подписку.'
      : 'Community Plus adds frames, backgrounds, effects and profile showcase settings. Some rewards have their own eligibility rules. Core PlaySpace features are free. Voluntary contributions do not grant a subscription.'}</p>
    <Rates lang={lang} />
    <Billing lang={lang} />
    <h2>{ru ? 'Как начинается и заканчивается срок' : 'When access starts and ends'}</h2>
    <p>{ru
      ? 'После открытия продаж выберите срок в календарных месяцах в приложении PlaySpace. Понадобятся аккаунт Community и интернет. Проверьте стоимость с учётом скидки, примите оферту и оплатите заказ через Robokassa. После проверки платежа доступ активируется или продлевается с даты окончания текущего срока. Статус можно проверить в разделе «Моя подписка». После окончания срока функции Plus будут недоступны до следующей активации.'
      : 'Once sales open, select a period in calendar months in PlaySpace. A Community account and internet access are required. Check the discounted total, accept the offer and pay via Robokassa. Verification activates access or extends it from the current expiry date. Check My subscription for status. Plus features stop at expiry until your next activation.'}</p>
    <h2>{ru ? 'Подарки' : 'Gifts'}</h2>
    <p>{ru
      ? 'Если получатель разрешил прямые подарки, срок добавится к его аккаунту после подтверждения платежа. Одноразовый код начинает действовать при активации. Когда подписка уже есть, подарок продлевает её. '
      : 'If the recipient allows direct gifts, access is added after payment confirmation. Single-use codes grant access on redemption. Gifts extend any active subscription. '}
      <a href={pathFor(lang, 'community-plus/offer') + '#gifts'}>{ru ? 'Условия подарков и перевыпуска кодов' : 'Gift and code reissue terms'}</a></p>
    <h2>{ru ? 'Чек, отказ и возврат' : 'Receipt, cancellation and refunds'}</h2>
    <p>{ru
      ? 'При оплате укажите контакт для получения чека НПД, если его запросит платёжная форма. Отказаться от договора можно в любое время. Для отказа, претензии или возврата напишите на '
      : 'Provide a receipt contact if requested at checkout. You may cancel at any time. To cancel, make a claim or request a refund, email '}<Email />{ru
      ? '. Укажите номер заказа, дату и сумму. ' : '. Include the order number, date and amount. '}
      <a href={pathFor(lang, 'community-plus/offer') + '#refunds'}>{ru ? 'Как рассчитывается возврат' : 'How refunds are calculated'}</a></p>
  </>
}

export function PlusLegal({ lang, page }: Local & { page: Extract<Page, LegalPage> }) {
  const ru = lang === 'ru'
  const date = <time dateTime={release.effective}>{dateText(lang, release.effective)}</time>
  const offer = ru ? 'Публичная оферта на предоставление доступа к PlaySpace Community Plus' : 'Public offer for access to PlaySpace Community Plus'
  const privacy = ru ? 'Политика обработки персональных данных Community Plus' : 'Community Plus personal data policy'
  const title = page === 'community-plus/offer' ? offer : page === 'community-plus/privacy' ? privacy : links[page][ru ? 0 : 1]
  return <article className="wrap plus-document">
    <a className="textlink" href={pathFor(lang, 'community-plus')}>← Community Plus</a>
    <h1>{title}</h1>
    <p>{ru ? 'Редакция от ' : 'Published '} {date} · {version}</p>
    <p>{ru ? 'Действует с ' : 'Effective from '}{date}</p>
    <p className="plus-status">{ru ? 'Продажи закрыты. Новые заказы пока недоступны.' : 'Sales are closed. New orders are currently unavailable.'}</p>
    <LegalLinks lang={lang} page={page} />
    {page === 'community-plus/terms' && <Summary lang={lang} />}
    {page === 'community-plus/offer' && <OfferV1 lang={lang} />}
    {page === 'community-plus/privacy' && <PrivacyV1 lang={lang} />}
    {page === archive && <>
      <p><a href="#offer">{links['community-plus/offer'][ru ? 0 : 1]}</a> · <a href="#privacy">{links['community-plus/privacy'][ru ? 0 : 1]}</a></p>
      <h2 className="plus-heading">{offer}</h2>
      <OfferV1 lang={lang} archived />
      <h2 className="plus-heading">{privacy}</h2>
      <PrivacyV1 lang={lang} />
    </>}
    {page === 'community-plus/archive' && <>
      <h2>{date}</h2>
      <p>{ru ? 'Первая редакция. Для заказа действует версия, указанная при его оформлении.' : 'First edition. Each order is subject to the version shown when it was placed.'}</p>
      <p><a href={pathFor(lang, archive)}>{ru ? 'Оферта и политика целиком' : 'Full offer and policy'} · {version}</a></p>
    </>}
    {page === 'community-plus/history' && <>
      <h2>{date}</h2>
      <p>{ru
        ? 'Опубликованы первая оферта и политика обработки данных Community Plus. В документах указаны четыре срока доступа, стоимость, разовая оплата без автоматических списаний, ручное продление, подарки, чеки НПД, отказ от договора и возвраты. Политика описывает обработку данных покупателей, получателей подарков и пользователей поддержки, включая Telegram.'
        : 'First Community Plus offer and data policy published. They cover four access periods, prices, one-time payments without automatic charges, manual renewal, gifts, NPD receipts, cancellation and refunds. The policy covers buyers, gift recipients and support users, including Telegram.'}</p>
      <p><a href={pathFor(lang, archive)}>{ru ? 'Открыть редакцию' : 'View edition'} · {version}</a></p>
    </>}
  </article>
}
