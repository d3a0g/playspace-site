// Frozen v1 text. A future release must keep this module and its public JSON for the archive.
import { docs, pathFor, type Lang } from './site'
import { durations, release } from './legal'

type Local = { lang: Lang }
const { provider } = release
export function Email() {
  return <a href={'mailto:' + provider.email}>{provider.email}</a>
}
export function Contacts({ lang }: Local) {
  const ru = lang === 'ru'
  return <dl className="plus-contacts">
    <dt>{ru ? 'Исполнитель и оператор персональных данных' : 'Service provider and data controller'}</dt>
    <dd><span lang="ru">{provider.name}</span><br />
      {ru ? 'Плательщик налога на профессиональный доход (НПД), ИНН ' : 'Professional income tax payer (NPD), Russian tax ID (INN) '}
      {provider.inn}<br />{ru ? provider.location : 'Kursk, Russia'}</dd>
    <dt>{ru ? 'Юридически значимые сообщения, претензии, возвраты и вопросы о данных' : 'Legal notices, claims, refunds and privacy requests'}</dt>
    <dd><Email /></dd>
    <dt>{ru ? 'Телефон' : 'Phone'}</dt>
    <dd><a href={'tel:' + provider.phone}>{provider.phone.replace(/^(\+7)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3-$4-$5')}</a></dd>
    <dt>{ru ? 'Техническая поддержка в Telegram' : 'Technical support on Telegram'}</dt>
    <dd><a href="https://t.me/PlaySpaceSupport_bot">PlaySpace Support</a></dd>
    <dt>{ru ? 'Сайт проекта' : 'Project website'}</dt>
    <dd><a href={pathFor(lang)}>PlaySpace</a></dd>
  </dl>
}
export function Rates({ lang }: Local) {
  const ru = lang === 'ru'
  return <table className="plus-prices">
    <thead><tr><th scope="col">{ru ? 'Срок доступа' : 'Access period'}</th>
      <th scope="col">{ru ? 'Базовая цена' : 'Base price'}</th></tr></thead>
    <tbody>{durations.map(period => <tr key={period.price}>
      <th scope="row">{period[lang]}</th><td>{period.price} {ru ? '₽' : 'RUB'}</td>
    </tr>)}</tbody>
  </table>
}
export function Billing({ lang }: Local) {
  return <p className="plus-billing">{lang === 'ru'
    ? 'Оплата разовая. Автоматических списаний и автопродления нет. Чтобы продлить доступ, самостоятельно оформите и оплатите новый заказ.'
    : 'One-time payment. No automatic charges or automatic renewal. To renew, place and pay for a new order yourself.'}</p>
}
export function OfferV1({ lang, archived = false }: Local & { archived?: boolean }) {
  const ru = lang === 'ru'
  const privacy = archived ? '#privacy' : pathFor(lang, 'community-plus/privacy')
  return <div id="offer">
    <h2>{ru ? '1. Исполнитель и заказчик' : '1. Provider and customer'}</h2>
    <p><span lang="ru">{provider.name}</span>{ru
      ? ', плательщик налога на профессиональный доход (НПД), ИНН '
      : ', a professional income tax payer (NPD), Russian tax ID (INN) '}{provider.inn}{ru
      ? ', далее «Исполнитель», предлагает заключить договор о возмездном предоставлении доступа к дополнительным возможностям PlaySpace Community Plus на условиях этой оферты. Заказчиком становится пользователь, оплативший заказ в порядке, указанном в разделе 3.'
      : ' (the Provider), offers paid access to additional PlaySpace Community Plus features on these terms. The Customer is the user who pays for an order under section 3.'}</p>
    <p>{ru
      ? 'Исполнитель предоставляет доступ на срок, выбранный при покупке. Покупка оформляется в разделе Community Plus совместимой версии PlaySpace. Для оформления и использования сетевых возможностей нужен аккаунт PlaySpace Community и доступ к интернету.'
      : 'Access lasts for the period selected at purchase. Place your order in Community Plus in a compatible version of PlaySpace. You need a PlaySpace Community account and internet access to order and use online features.'}</p>
    <h2>{ru ? '2. Что входит в подписку' : '2. What the subscription includes'}</h2>
    <p>{ru
      ? 'Community Plus даёт доступ к дополнительным настройкам оформления профиля на оплаченный срок. В него могут входить рамки аватара, фоны, значки, эффекты и расширенные настройки витрины. Состав тарифа и доступность отдельных элементов показаны в приложении перед оформлением заказа. Для получения некоторых коллекционных предметов и наград нужно выполнить условия, указанные в их карточках.'
      : 'Community Plus provides additional profile customization for the paid period. This may include avatar frames, backgrounds, badges, effects and advanced showcase settings. The app lists included features and item availability before you order. Some collectibles and rewards have separate requirements listed on their cards.'}</p>
    <p>{ru
      ? 'Скачивание и основные функции PlaySpace бесплатны. Игры, ключи для игр и услуги сторонних платформ оплачиваются отдельно по условиям их поставщиков. Для безвозмездных переводов действует '
      : 'PlaySpace downloads and core features are free. Games, keys and third-party services are sold separately under their providers’ terms. Voluntary contributions are covered by the '}
      <a href={docs + 'legal/support-offer.md'}>{ru ? 'оферта о добровольной поддержке PlaySpace' : 'PlaySpace voluntary support offer'}</a>.</p>
    <h2 id="payment">{ru ? '3. Цена, оформление и оплата' : '3. Prices, ordering and payment'}</h2>
    <Rates lang={lang} />
    <p>{ru
      ? 'Сроки исчисляются в календарных месяцах. Перед созданием заказа проверьте вид покупки, срок и итоговую сумму в рублях с учётом скидки. Ознакомьтесь с офертой и поставьте отметку «Я принимаю условия публичной оферты и подтверждаю разовую оплату Community Plus». Выберите способ оплаты на защищённой странице Robokassa.'
      : 'Periods are measured in calendar months. Before placing an order, check the purchase type, period and final price in rubles after any discount. Read the offer and tick the box to accept it and confirm a one-time payment for Community Plus. Choose your payment method on the secure Robokassa page.'}</p>
    <p>{ru
      ? 'Акцепт оферты — оплата выставленного заказа после ознакомления с офертой. Договор считается заключённым с момента подтверждения успешного платежа платёжным сервисом. Условия покупки определяются ценой, видом заказа, сроком и редакцией оферты, действовавшими для оформленного заказа. При приостановке продаж приложение сообщает о недоступности новых заказов.'
      : 'Payment for the order after reviewing the offer constitutes acceptance. The contract takes effect when the payment service confirms successful payment. The price, purchase type, term and offer version applicable to that order determine the purchase terms. The app indicates when new orders are unavailable.'}</p>
    <Billing lang={lang} />
    <h2 id="activation">{ru ? '4. Предоставление доступа и срок' : '4. Activation and access period'}</h2>
    <p>{ru
      ? 'Доступ открывается после проверки подтверждения платежа. Для покупки себе статус и дату окончания можно проверить в разделе «Моя подписка». Когда у получателя уже есть действующая подписка, приобретённый срок прибавляется к дате её окончания. В остальных случаях отсчёт начинается с момента выдачи доступа. Если в месяце окончания нет соответствующего числа, срок заканчивается в последний день этого месяца.'
      : 'Access is activated once payment confirmation is verified. For your own purchase, check the status and expiry date under My subscription. If the recipient already has an active subscription, the new period starts at its expiry. Otherwise it starts when access is granted. If the corresponding day does not exist in the final month, the period ends on the last day of that month.'}</p>
    <p>{ru
      ? 'Если платёж подтверждён, а доступ ещё не появился, обновите статус заказа в приложении или обратитесь к Исполнителю по контактам из раздела 9. Укажите номер заказа, дату и сумму. Дождитесь сверки перед новой оплатой.'
      : 'If payment is confirmed but access is missing, refresh the order status in the app or contact the Provider under section 9 with the order number, date and amount. Wait for verification before paying again.'}</p>
    <p>{ru
      ? 'По окончании срока функции, которые требуют действующей подписки, становятся недоступны. Приложение сохраняет выбранное оформление для применения после продления, пока существует профиль и оформление доступно для повторного применения по условиям предмета. Наличие отдельных наград зависит от условий их получения.'
      : 'Features requiring a subscription become unavailable on expiry. The app keeps your customization for renewal while your profile exists and the item terms allow reuse. Individual rewards depend on their eligibility rules.'}</p>
    <h2 id="gifts">{ru ? '5. Подарки и подарочные коды' : '5. Gifts and gift codes'}</h2>
    <p>{ru
      ? 'Когда подарки доступны в приложении, заказчик может приобрести срок Community Plus для другого аккаунта или получить одноразовый код на выбранный срок. Цена, вид подарка и срок подписки показываются до оплаты. Для прямого подарка получатель должен разрешить такие подарки в своём профиле.'
      : 'When gifts are available in the app, you may buy Community Plus for another account or get a single-use code for the selected period. The price, gift type and period are shown before payment. Direct gifts require the recipient to allow gifts in their profile.'}</p>
    <p>{ru
      ? 'Прямой подарок продлевает подписку получателя после подтверждения платежа. Если доставка в аккаунт стала невозможна до подтверждения, право на срок доступно покупателю в виде подарочного кода. Оплаченный код можно выпустить в разделе отправленных подарков и активировать на своём аккаунте либо передать получателю. Срок подписки по коду начинается при его активации либо прибавляется к действующему сроку. Код действует до указанной при оформлении даты, если для него задано такое ограничение.'
      : 'A direct gift extends the recipient’s access after payment confirmation. If delivery becomes impossible before confirmation, the buyer can obtain a gift code instead. Issue a paid code under sent gifts, then redeem it yourself or send it to the recipient. The period starts on redemption or extends active access. Any redemption deadline is shown when ordering.'}</p>
    <p>{ru
      ? 'Код активируется один раз. До передачи храните его в закрытом месте. При перевыпуске до активации прежний код утрачивает силу. При подтверждённом возврате платы связанный код отключается, а если доступ был выдан, срок пересчитывается с учётом остальных начислений. Обращение по оплате направляет заказчик, оформивший заказ.'
      : 'A code can be redeemed once. Keep it private until delivery. Reissuing an unused code invalidates the previous one. A confirmed refund disables the code and recalculates any access already granted, taking other credits into account. The buyer submits payment inquiries.'}</p>
    <h2>{ru ? '6. Электронный чек' : '6. Electronic receipt'}</h2>
    <p>{ru
      ? 'Исполнитель обеспечивает формирование и передачу заказчику чека НПД в порядке статьи 14 Федерального закона от 27.11.2018 № 422-ФЗ. Для оплаты через Robokassa используется сервис «Робочеки СМЗ», передающий сведения о расчёте для регистрации в «Мой налог». В чеке отражаются фактически оплаченная позиция и сумма. Укажите доступный контакт, когда платёжная форма запросит его для получения чека.'
      : 'The Provider issues and delivers an NPD receipt under Article 14 of Russian Federal Law No. 422-FZ of November 27, 2018. For Robokassa payments, the Robocheki SMZ service submits transaction details for registration in My Tax. The receipt shows the actual item and amount paid. Provide a reachable contact when the payment page requests one for receipt delivery.'}</p>
    <p>{ru
      ? 'Если чек не поступил или в нём обнаружена ошибка, направьте Исполнителю номер заказа, дату и сумму платежа. Исполнитель проверит регистрацию чека и при необходимости обеспечит его передачу или корректировку в установленном порядке.'
      : 'For a missing or incorrect receipt, send the Provider your order number, date and amount. The Provider will verify registration and arrange delivery or correction as required.'}</p>
    <h2 id="refunds">{ru ? '7. Отказ от договора, недостатки услуги и возвраты' : '7. Cancellation, service issues and refunds'}</h2>
    <p>{ru
      ? 'До оплаты достаточно закрыть платёжную форму. После оплаты заказчик вправе в любое время отказаться от договора, уведомив Исполнителя. При отказе расчёт производится по применимому законодательству с учётом оказанной части услуги и документально подтверждённых фактически понесённых расходов Исполнителя по конкретному договору в той мере, в которой закон допускает их удержание. Исполнитель сообщает расчёт и основания удержаний. Размер требований при недостатках услуги, ошибочном или повторном платеже зависит от обстоятельств и применимого законодательства.'
      : 'Before payment, simply close the checkout page. After payment, the Customer may cancel the contract at any time by notifying the Provider. The settlement accounts for services already provided and actual documented expenses for this contract only to the extent allowed by law. The Provider explains the calculation and any deductions. Claims for service defects and erroneous or duplicate payments depend on the circumstances and applicable law.'}</p>
    <p>{ru ? 'Для отказа, претензии или возврата напишите на ' : 'To cancel, make a claim or request a refund, email '}<Email />{ru
      ? '. Укажите номер заказа, дату и сумму. Если номера заказа нет, укажите сумму, дату и идентификатор операции из платёжного документа. При необходимости приложите подтверждение с закрытыми лишними данными. Полный номер карты, защитный код, пароли и коды из SMS присылать нельзя.'
      : '. Include the order number, date and amount. If the order number is missing, provide the amount, date and transaction ID from the payment record. Redact unrelated details from any supporting documents. Never send a full card number, security code, password or SMS code.'}</p>
    <p>{ru
      ? 'Исполнитель рассматривает обращение и оформляет причитающийся возврат в сроки, установленные законом. Обычно возврат перечисляется на исходное средство оплаты через Robokassa. Если это невозможно, Исполнитель согласует безопасный способ с заказчиком. Исполнитель сообщает дату оформления возврата, а срок зачисления зависит от платёжного сервиса и банка. Доступ пересчитывается с учётом возвращённого периода и других действующих приобретений.'
      : 'The Provider reviews the request and issues any refund due within statutory time limits, normally via Robokassa to the original payment method. If that is impossible, the Provider and Customer agree on a secure alternative. The Provider reports the refund date. The time to credit the funds depends on the payment service and bank. Access is recalculated based on the refunded period and other active purchases.'}</p>
    <h2>{ru ? '8. Данные и изменения условий' : '8. Data and changes to terms'}</h2>
    <p>{ru
      ? 'Исполнитель обрабатывает данные аккаунта, заказа и обращений для исполнения договора, учёта платежей, выдачи чека и рассмотрения обращений. Реквизиты платёжного средства вводятся на стороне Robokassa. Для прямого подарка данные аккаунта получателя используются для выдачи доступа и обработки связанных обращений. Подробнее об этом в '
      : 'The Provider processes account, order and inquiry data to perform the contract, record payments, issue receipts and handle requests. Payment credentials are entered on Robokassa. Recipient account data is used to deliver direct gifts and handle related requests. See the '}
      <a href={privacy}>{ru ? 'политике обработки персональных данных Community Plus' : 'Community Plus privacy policy'}</a>.</p>
    <p>{ru
      ? 'Новая редакция оферты применяется к заказам, оформленным с даты её вступления в силу. Уже приобретённый срок и согласованные условия покупки сохраняются. Споры разрешаются по законодательству Российской Федерации. Условия оферты применяются с учётом обязательных прав заказчика, включая положения законодательства о защите прав потребителей в случаях, когда оно применимо.'
      : 'New versions apply to orders placed from their effective date. Previously purchased periods and agreed purchase terms are preserved. Russian law governs disputes. Mandatory customer rights, including applicable consumer protections, remain in force.'}</p>
    <h2 id="contacts">{ru ? '9. Реквизиты и контакты' : '9. Provider details and contacts'}</h2>
    <Contacts lang={lang} />
  </div>
}
