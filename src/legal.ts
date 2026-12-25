// Public, approved fields only. Loaded by the static renderer and publication audit.
import data from './community-plus-npd-v1.json' with { type: 'json' }

export const version = 'community-plus-npd-v1'
function valid(value: unknown): asserts value {
  if (!value) throw new Error('Incomplete or unapproved Community Plus publication data')
}
function fields(value: object, keys: string[]) {
  valid(value && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)))
}

export function validInn(inn: string) {
  if (typeof inn !== 'string' || !/^\d{12}$/.test(inn) || /^0+$/.test(inn)) return false
  const verify = (weights: number[]) =>
    weights.reduce((sum, w, i) => sum + w * Number(inn[i]), 0) % 11 % 10 === Number(inn[weights.length])
  return verify([7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) && verify([3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8])
}

export function approval(obj: typeof data) {
  fields(obj, ['version', 'effective', 'approved', 'salesOpen', 'provider', 'prices'])
  valid(obj.version === version && obj.approved === true && obj.salesOpen === false)
  valid(obj.effective === '2026-12-25' && JSON.stringify(obj.prices) === '[99,249,449,799]')
  const p = obj.provider
  fields(p, ['name', 'inn', 'location', 'email', 'phone'])
  valid(typeof p.name === 'string' && /^[А-ЯЁ][а-яё-]+( [А-ЯЁ][а-яё-]+){2}$/u.test(p.name))
  valid(p.location === 'Россия, Курск' && validInn(p.inn))
  valid(typeof p.email === 'string' && /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(p.email))
  valid(typeof p.phone === 'string' && /^\+7\d{10}$/.test(p.phone))
  return obj
}
export const release = approval(data)
export const durations = [
  { ru: '1 месяц', en: '1 month' },
  { ru: '3 месяца', en: '3 months' },
  { ru: '6 месяцев', en: '6 months' },
  { ru: '12 месяцев', en: '12 months' },
].map((period, i) => ({ ...period, price: release.prices[i] }))
