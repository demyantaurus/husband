import { formatByPhoneInput, normalizeByPhone } from './phone-by'

export function formatPriceFrom(value: number): string {
  return `от ${new Intl.NumberFormat('ru-BY').format(value)} руб.`
}

export function formatPhoneDisplay(phone: string): string {
  const normalized = normalizeByPhone(phone)
  return normalized ? formatByPhoneInput(normalized) : phone.trim()
}

export function formatDate(
  value?: string | number | Date | null,
  locale: string = 'ru-RU',
): string | null {
  if (value == null || value === '') return null
  try {
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return null
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return null
  }
}
