export const ORDER_SOURCES = [
  { label: 'Сайт', value: 'website' },
  { label: 'Приложение (PWA)', value: 'pwa' },
  { label: 'Куфар', value: 'kufar' },
  { label: 'Онлайнер', value: 'onliner' },
  { label: 'Сарафанное радио', value: 'referral' },
  { label: 'Telegram', value: 'telegram' },
] as const

export type OrderSource = (typeof ORDER_SOURCES)[number]['value']

export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  website: 'Сайт',
  pwa: 'Приложение (PWA)',
  kufar: 'Куфар',
  onliner: 'Онлайнер',
  referral: 'Сарафанное радио',
  telegram: 'Telegram',
}

export const LEAD_STATUS_LABELS: Record<string, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Завершена',
  spam: 'Спам',
}
