export const CONTACT_METHODS = [
  { label: 'Телефон', value: 'phone' },
  { label: 'Почта', value: 'email' },
  { label: 'Viber', value: 'viber' },
  { label: 'Telegram', value: 'telegram' },
] as const

export type ContactMethod = (typeof CONTACT_METHODS)[number]['value']

export const CONTACT_METHOD_VALUES = ['phone', 'email', 'viber', 'telegram'] as const satisfies readonly ContactMethod[]

export const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  phone: 'Телефон',
  email: 'Почта',
  viber: 'Viber',
  telegram: 'Telegram',
}

export function contactMethodLabel(value?: string | null): string | null {
  if (!value) return null
  return CONTACT_METHOD_LABELS[value as ContactMethod] || value
}
