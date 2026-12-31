import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { approval, durations, release, validInn, version } from '../src/legal'
import { base, languages, pages, pathFor } from '../src/site'

// Pin the approved public fields. The checksum catches even a valid but different INN.
const fingerprint = createHash('sha256').update(JSON.stringify(release)).digest('hex')
assert.equal(fingerprint, 'de16bc22bb5689ef2d76895003136ca409867c78f42fe942f64d50b9207c9ec8', 'Unexpected v1 public details')
const { provider } = release
for (const index of [10, 11]) {
  const digits = [...provider.inn]
  digits[index] = String((Number(digits[index]) + 1) % 10)
  assert.ok(!validInn(digits.join('')), 'INN check digit not enforced')
}
for (const invalid of [{ salesOpen: true }, { approved: false }, { effective: '' }, { privatePath: 'x' },
  { provider: { ...provider, email: '' } }, { prices: [0] }]) {
  assert.throws(() => approval({ ...release, ...invalid }))
}

let count = 0
for (const lang of languages) {
  const ru = lang === 'ru'
  const snapshot = 'community-plus/archive/community-plus-npd-v1'
  const html = (path: string) => readFileSync('dist/' + path.slice(base.length) + 'index.html', 'utf8')
  const archive = html(pathFor(lang, snapshot))
  for (const route of pages.filter(page => page.startsWith('community-plus'))) {
    const page = html(pathFor(lang, route))
    const main = page.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1]
    assert.ok(main, route + ' missing main content')
    const check = (part: string) => assert.ok(main.includes(part), route + ' missing required content (' + lang + ')')
    for (const [name, value] of Object.entries({
      'terms-version': version, 'terms-effective': release.effective, 'terms-status': 'approved', sales: 'closed',
    })) assert.ok(page.includes('name="playspace-' + name + '" content="' + value + '"'), route + ' missing release metadata')
    assert.ok(!/<form\b|href="[^"]*robokassa|\[ДД|\[HTTPS|\[ПУБЛИЧНЫЙ|placeholder|Проект для согласования|\bdraft\b|[A-Z]:[\\/](Users|LauncherPlaySpace)/i.test(main), route + ' contains draft or checkout material')
    if (route === 'community-plus') {
      check(ru ? 'Временно недоступно' : 'Temporarily unavailable')
      check(ru ? 'Авторизация и социальные функции временно недоступны.' : 'Sign-in and social features are temporarily unavailable.')
      check(ru ? 'Продажи закрыты.' : 'Sales are closed.')
      check('href="https://t.me/LauncherPlaySpace"')
      check('href="' + pathFor(lang, 'download') + '"')
      assert.ok(!/<table\b|PlaySpaceSupport_bot|href="[^"]*checkout/i.test(main), 'Closed Community must not advertise subscriptions or offer login')
    } else {
      check(ru ? 'Продажи закрыты.' : 'Sales are closed.')
      check(version)
      check('dateTime="' + release.effective + '"')
    }
    for (const doc of ['community-plus/offer', 'community-plus/privacy'] as const) {
      if (doc !== route) check('href="' + pathFor(lang, doc) + '"')
    }
    if (['community-plus/terms', 'community-plus/offer', snapshot].includes(route)) {
      for (const period of durations) check('>' + period[lang] + '</th><td>' + period.price + (ru ? ' ₽' : ' RUB') + '</td>')
      check(ru ? 'Автоматических списаний и автопродления нет' : 'No automatic charges or automatic renewal')
    }
    if (['community-plus/offer', 'community-plus/privacy', snapshot].includes(route)) {
      for (const part of [provider.name, provider.inn, 'mailto:' + provider.email, 'tel:' + provider.phone,
        'Robokassa', 'Telegram', ru ? provider.location : 'Kursk, Russia']) check(part)
    }
    if (route === 'community-plus/offer' || route === 'community-plus/privacy') {
      const id = route.split('/')[1]
      const doc = main.match(new RegExp('<div id="' + id + '">[\\s\\S]*?</div>'))?.[0]
      assert.ok(doc && archive.includes(doc.replace(pathFor(lang, 'community-plus/privacy'), '#privacy')), 'Archive mismatch ' + lang + '/' + id)
      if (id === 'offer') {
        check(ru ? 'в любое время отказаться от договора' : 'cancel the contract at any time')
        check(ru ? 'Робочеки СМЗ' : 'Robocheki SMZ')
      } else {
        check(ru ? 'отзыв согласия' : 'withdrawal of consent')
        check(ru ? 'идентификатору пользователя или чата' : 'user or chat ID')
      }
    }
    if (route === 'community-plus/archive' || route === 'community-plus/history') check(pathFor(lang, snapshot))
    count++
  }
}
for (const file of readdirSync('dist/assets').filter(name => name.endsWith('.js'))) {
  const script = readFileSync('dist/assets/' + file, 'utf8')
  assert.ok(!Object.values(provider).some(value => script.includes(value)), 'Public details unexpectedly included in client JS')
}
assert.equal(count, 14)
console.log('Verified ' + count + ' Community Plus pages, public v1 details, archive parity and closed sales')
