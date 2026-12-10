import { digitsOnly, normalizeByPhone } from './phone-by'

/** Stable key for comparing BY phones across formats. */
export function phoneMatchKey(value: string): string {
  const normalized = normalizeByPhone(value)
  const digits = digitsOnly(normalized || value)
  if (digits.length >= 12 && digits.startsWith('375')) return digits
  if (digits.length >= 9) return digits.slice(-9)
  return digits
}

export function phonesMatch(a: string, b: string): boolean {
  const keyA = phoneMatchKey(a)
  const keyB = phoneMatchKey(b)
  if (!keyA || !keyB) return false
  if (keyA === keyB) return true
  return keyA.slice(-9) === keyB.slice(-9)
}
