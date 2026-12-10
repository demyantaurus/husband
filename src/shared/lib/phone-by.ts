/** Belarus phone helpers: +375 (XX) XXX-XX-XX */

const BY_CODES = new Set(['25', '29', '33', '44', '17'])

export const BY_PHONE_PLACEHOLDER = '+375 (__) ___-__-__'
export const BY_PHONE_EXAMPLE = '+375 (29) 123-45-67'

/** Digits only, without leading country code preference */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Normalize to E.164-like +375XXXXXXXXX or null if invalid length/code.
 * Accepts: +375…, 375…, 80…, 0… (local), bare 29… (9 digits).
 */
export function normalizeByPhone(value: string): string | null {
  let digits = digitsOnly(value)

  if (digits.startsWith('80') && digits.length >= 11) {
    digits = `375${digits.slice(2)}`
  } else if (digits.startsWith('0') && digits.length >= 10) {
    digits = `375${digits.slice(1)}`
  } else if (digits.length === 9 && BY_CODES.has(digits.slice(0, 2))) {
    digits = `375${digits}`
  }

  if (!digits.startsWith('375')) return null
  if (digits.length !== 12) return null

  const code = digits.slice(3, 5)
  if (!BY_CODES.has(code)) return null

  return `+${digits}`
}

export function isValidByPhone(value: string): boolean {
  return normalizeByPhone(value) !== null
}

/** Live mask while typing: +375 (XX) XXX-XX-XX */
export function formatByPhoneInput(value: string): string {
  let digits = digitsOnly(value)

  if (digits.startsWith('80')) digits = `375${digits.slice(2)}`
  else if (digits.startsWith('0') && !digits.startsWith('375')) digits = `375${digits.slice(1)}`
  else if (!digits.startsWith('375')) {
    if (digits.length > 0 && digits.length <= 9) digits = `375${digits}`
  }

  digits = digits.slice(0, 12)
  const rest = digits.startsWith('375') ? digits.slice(3) : digits

  let out = '+375'
  if (rest.length === 0) return out

  out += ` (${rest.slice(0, Math.min(2, rest.length))}`
  if (rest.length <= 2) return out

  out += `) ${rest.slice(2, Math.min(5, rest.length))}`
  if (rest.length <= 5) return out

  out += `-${rest.slice(5, Math.min(7, rest.length))}`
  if (rest.length <= 7) return out

  out += `-${rest.slice(7, 9)}`
  return out
}

export function byPhoneHref(value: string): string {
  return normalizeByPhone(value) || value.replace(/\s/g, '')
}
