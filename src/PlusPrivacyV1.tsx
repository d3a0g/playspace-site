import type { Lang } from './site'
import { Contacts, Email } from './PlusDocumentsV1'

export function PrivacyV1({ lang }: { lang: Lang }) {
  const ru = lang === 'ru'
  return <div id="privacy">
    <h2>{ru ? '1. Оператор и область действия' : '1. Controller and scope'}</h2>
    <p>{ru
      ? 'Политика относится к покупателям Community Plus, получателям подарков и людям, которые обращаются по вопросам подписки. Она охватывает оформление и исполнение заказов в PlaySpace, платежи, чеки, запросы и возвраты.'
      : 'This policy covers Community Plus buyers, gift recipients and people contacting us about the subscription. It applies to orders placed and fulfilled in PlaySpace, payments, receipts, inquiries and refunds.'}</p>
    <Contacts lang={lang} />
    <h2>{ru ? '2. Какие данные нужны и зачем' : '2. Data and purposes'}</h2>
    <p>{ru
      ? 'Для создания и проверки заказа оператор использует идентификаторы пользователя и заказа, вид покупки, срок, цену, применённую скидку, итоговую сумму, версию принятых условий и время принятия. Эти сведения позволяют восстановить согласованные условия и проверить оплату.'
      : 'To create and verify an order, the controller uses user and order IDs, purchase type, period, price, applicable discount, final amount, accepted terms version and time of acceptance. This records the agreed terms and helps verify payment.'}</p>
    <p>{ru
      ? 'Для расчётов, чека и возврата используются идентификаторы и даты операций, сумма, наименование услуги, статус платежа и возврата, а также контакт для передачи чека, если он указан. Для предоставления доступа учитываются даты активации и окончания срока, сведения о продлении и пересчёте.'
      : 'Payments, receipts and refunds use transaction IDs and dates, amount, service name, payment and refund status and a receipt contact if supplied. Access records include activation and expiry dates, renewals and adjustments.'}</p>
    <p>{ru
      ? 'Для доставки подарка и предотвращения повторной активации учитываются идентификаторы отправителя и получателя, возможность получения подарка, вид и статус подарка, данные о выпуске и погашении кода. При прямой отправке получатель определяется по аккаунту, при активации кода — по аккаунту, в котором его применили.'
      : 'Gift delivery and prevention of duplicate redemption use sender and recipient IDs, gift eligibility, type and status, and issuance and redemption records. Direct gifts identify the receiving account at delivery. Code gifts identify the account used to redeem the code.'}</p>
    <h2>{ru ? '3. Обращения и Telegram' : '3. Inquiries and Telegram'}</h2>
    <p>{ru ? 'Для обращений, претензий и возвратов пишите на ' : 'For inquiries, claims and refunds, email '}<Email />{ru
      ? '. Для ответа и сверки нужны адрес отправителя, содержание переписки, сведения о заказе и предоставленные подтверждения. Скрывайте лишние данные. Никому не передавайте пароль, код из SMS, полный номер или защитный код карты.'
      : '. The sender’s address, correspondence, order details and any supporting evidence are used to verify and answer your request. Redact unrelated data. Never share passwords, SMS codes, full card numbers or card security codes.'}</p>
    <p>{ru
      ? 'При обращении в техническую поддержку через Telegram бот и сотрудники поддержки получают доступ к имени, идентификатору пользователя или чата, сообщениям и вложениям, которые вы отправляете. Для ведения обращения используются его номер, статус и ссылки на сообщения. Сообщения остаются в Telegram и обрабатываются по правилам сервиса. Для покупки не требуется писать в Telegram.'
      : 'When you contact technical support through Telegram, the bot and support staff can access your name, user or chat ID and the messages and attachments you send. Ticket numbers, status and message references are used to track requests. Messages remain on Telegram under its own rules. Contacting Telegram support is optional for buyers.'}</p>
    <p>{ru
      ? 'Если вы подключили уведомления в Telegram, для доставки используются идентификатор чата, настройки уведомлений и сведения о соответствующем событии. Отключение уведомлений не прекращает оплаченный доступ.'
      : 'If you enable Telegram notifications, delivery uses your chat ID, notification settings and information about the relevant event. Disabling notifications does not cancel paid access.'}</p>
    <h2>{ru ? '4. Правовые основания и способы обработки' : '4. Legal grounds and processing methods'}</h2>
    <p>{ru
      ? 'Основания по статье 6 Федерального закона № 152-ФЗ — заключение договора по инициативе пользователя и исполнение договора с заказчиком либо в пользу получателя, а также выполнение установленных законом обязанностей, включая налоговый учёт и рассмотрение требований. Обработка ограничивается необходимыми для этих целей данными. Если для иной цели требуется согласие, оно запрашивается отдельно и может быть отозвано по электронной почте.'
      : 'Under Article 6 of Russian Federal Law No. 152-FZ, processing is based on entering into a contract at the user’s request, performing it for the buyer or beneficiary, and fulfilling legal obligations including tax reporting and handling claims. Only data necessary for those purposes is used. If a separate purpose requires consent, it is requested separately and can be withdrawn by email.'}</p>
    <p>{ru
      ? 'Оператор получает сведения от пользователя, из аккаунта, от отправителя подарка и от платёжного сервиса. Вручную и с использованием программ он собирает, записывает, систематизирует, хранит, уточняет, извлекает, использует, передаёт по назначению, блокирует, удаляет и уничтожает данные. Доступ ограничивается задачами обработки заказов и обращений.'
      : 'Data comes from users, their accounts, gift senders and the payment service. The controller collects, records, organizes, stores, updates, retrieves, uses, shares for the specified purposes, restricts, deletes and destroys data, both manually and electronically. Access is limited to order and inquiry handling tasks.'}</p>
    <h2>{ru ? '5. Платёжный сервис и чек' : '5. Payment service and receipt'}</h2>
    <p>{ru
      ? 'Для оплаты Robokassa получает сведения о заказе, сумме и услуге. Платёжные реквизиты вводятся на стороне Robokassa. Платёжный сервис передаёт сведения для подтверждения расчёта. Для регистрации чека НПД сведения о расчёте передаются через «Робочеки СМЗ» в «Мой налог» ФНС России. Контакт, указанный для получения чека, используется для его передачи.'
      : 'Robokassa receives order, amount and service details for payment. Payment credentials are entered on Robokassa. The payment service returns transaction confirmation details. For an NPD receipt, transaction data is submitted via Robocheki SMZ to My Tax at the Russian Federal Tax Service. The receipt contact is used for delivery.'}</p>
    <h2>{ru ? '6. Сроки и удаление' : '6. Retention and deletion'}</h2>
    <p>{ru
      ? 'Сведения о доступе и подарках нужны до исполнения обязательств и завершения связанных перерасчётов, сведения об обращении — до его разрешения, настройки уведомлений — пока они подключены. Данные расчётов и подтверждения договора хранятся в течение обязательных сроков учёта и в пределах сроков, необходимых для разрешения споров при наличии законного основания.'
      : 'Access and gift records are needed until obligations and related adjustments are complete, inquiry records until resolution and notification settings while enabled. Transaction and contract records are kept for mandatory reporting periods and as necessary to resolve disputes where legally justified.'}</p>
    <p>{ru
      ? 'После достижения цели или утраты основания для обработки оператор прекращает обработку и уничтожает данные в предусмотренные законом сроки, если нет другого законного основания для хранения. Отзыв согласия не прекращает обработку, необходимую по договору или закону.'
      : 'When the purpose is fulfilled or the legal basis ends, the controller stops processing and destroys the data within statutory deadlines unless another lawful basis applies. Withdrawal of consent does not end processing required by contract or law.'}</p>
    <h2>{ru ? '7. Права и обращения' : '7. Rights and requests'}</h2>
    <p>{ru ? 'Напишите на ' : 'Email '}<Email />{ru
      ? ', чтобы запросить сведения об обработке, уточнение, блокирование или уничтожение данных, прекращение обработки либо отзыв согласия. Укажите, к какому аккаунту, заказу или обращению относится запрос. Оператор может запросить сведения для проверки полномочий заявителя и отвечает в установленные законом сроки. Действия оператора можно обжаловать в Роскомнадзоре или суде.'
      : ' for information about processing, correction, restriction, destruction, cessation of processing or withdrawal of consent. Identify the relevant account, order or ticket. The controller may request proof of authority and responds within statutory deadlines. You may lodge a complaint with Roskomnadzor or apply to a court.'}</p>
  </div>
}
