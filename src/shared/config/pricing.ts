/** Минимальная стоимость выезда (г. Минск) по умолчанию, BYN. */
export const MIN_VISIT_MINSK_BYN = 50

/** Подставляется в текстах CMS вместо суммы минимального заказа. */
export const MIN_ORDER_PLACEHOLDER = '{мин}'

/** Поездка за материалами — по согласованию. */
export const materialsTripNote =
  'Также при необходимости оговаривается поездка в магазин за материалами.'

export function resolveMinOrder(value?: number | null): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : MIN_VISIT_MINSK_BYN
}

export function formatMinOrder(value?: number | null): string {
  return new Intl.NumberFormat('ru-BY').format(resolveMinOrder(value))
}

export function buildPricingNotes(value?: number | null) {
  const amount = formatMinOrder(value)
  const minVisitNote = `Минимальная стоимость выезда по г. Минску — ${amount} руб., по Минскому району уточняйте индивидуально.`
  return {
    amount,
    minVisitNote,
    pricingTermsNote: `${minVisitNote} ${materialsTripNote}`,
    minVisitNoteShort: `Минск — от ${amount} руб. · Минский р-н — индивидуально · магазин — по договорённости`,
  }
}

const defaults = buildPricingNotes()

/** Полная формулировка для страниц, оферты, FAQ. */
export const minVisitNote = defaults.minVisitNote

/** Полные условия выезда для страниц и FAQ. */
export const pricingTermsNote = defaults.pricingTermsNote

/** Короткая формулировка для полос доверия, футера, OG. */
export const minVisitNoteShort = defaults.minVisitNoteShort

const MINSK = '(?:г\\.\\s*)?Минску'
const SEP = '\\s*[—–-]\\s*(?:от\\s+)?'
const AMOUNT = '(\\d+(?:[.,]\\d+)?)(\\s*руб)'

const MIN_ORDER_PHRASES = [
  `минимальн[а-яё]*\\s+(?:стоимость\\s+)?(?:выезд[а]?|заказ[а]?)\\s+по\\s+${MINSK}${SEP}`,
  `выезд\\s+по\\s+${MINSK}${SEP}`,
  `по\\s+${MINSK}\\s+(?:минимальный\\s+)?выезд${SEP}`,
  'Минск\\s*(?:[—–-]\\s*)?(?:выезд\\s+)?от\\s+',
].map((prefix) => new RegExp(`(${prefix})${AMOUNT}`, 'gi'))

const VISIT_FROM_MINSK = /(выезд\s+от\s+)\d+(?:[.,]\d+)?(\s*руб\.?\s+по\s+Минску)/gi

/** Подставляет актуальную сумму минимального заказа в тексты CMS. */
export function applyMinOrder(text: string, value?: number | null): string {
  const amount = formatMinOrder(value)
  let next = text.split(MIN_ORDER_PLACEHOLDER).join(amount)
  for (const phrase of MIN_ORDER_PHRASES) {
    next = next.replace(phrase, (_match, prefix: string, _old: string, suffix: string) =>
      `${prefix}${amount}${suffix}`,
    )
  }
  return next.replace(VISIT_FROM_MINSK, (_match, prefix: string, suffix: string) =>
    `${prefix}${amount}${suffix}`,
  )
}

/** Рекурсивно применяет applyMinOrder ко всем строкам документа. */
export function applyMinOrderDeep<T>(input: T, value?: number | null): T {
  if (typeof input === 'string') return applyMinOrder(input, value) as T
  if (Array.isArray(input)) return input.map((item) => applyMinOrderDeep(item, value)) as T
  if (input && typeof input === 'object' && Object.getPrototypeOf(input) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(input).map(([key, item]) => [key, applyMinOrderDeep(item, value)]),
    ) as T
  }
  return input
}

export function formatMinOrderLegal(value?: number | null): string {
  const amount = resolveMinOrder(value)
  const mod10 = amount % 10
  const mod100 = amount % 100
  const unit =
    !Number.isInteger(amount) || (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
      ? 'белорусских рубля'
      : mod10 === 1 && mod100 !== 11
        ? 'белорусский рубль'
        : 'белорусских рублей'
  return `${formatMinOrder(amount)} ${unit}`
}
