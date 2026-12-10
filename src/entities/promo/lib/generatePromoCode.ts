/** Short memorable Cyrillic roots + 2 digits → e.g. ТУК42, БАХ07 */
const ROOTS = [
  'ТУК',
  'БАХ',
  'БИТ',
  'ЗУБ',
  'БОЙ',
  'СТУК',
  'КЛИН',
  'УДАР',
  'ФИКС',
  'ХЛОП',
  'ГВОЗД',
  'МАСТЕР',
] as const

function pickRoot(): string {
  return ROOTS[Math.floor(Math.random() * ROOTS.length)]!
}

function pickDigits(): string {
  return String(10 + Math.floor(Math.random() * 90))
}

export function generatePromoCodeCandidate(): string {
  return `${pickRoot()}${pickDigits()}`
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '')
}
