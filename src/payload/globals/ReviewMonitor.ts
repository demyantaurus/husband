import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

export const ReviewMonitor: GlobalConfig = {
  slug: 'review-monitor',
  label: 'Мониторинг отзывов',
  admin: {
    group: 'Настройки',
    description:
      'Ежедневная проверка отзывов под объявлениями на Куфаре, Онлайнере и других площадках. Выключите, чтобы остановить автозапуск и уведомления.',
  },
  access: {
    read: authenticated,
    update: authenticated,
  },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Включить мониторинг',
      defaultValue: true,
      admin: {
        description:
          'Если выключено, ежедневная проверка не запускается и бот не присылает новые отзывы. Список страниц и уже собранные отзывы сохраняются.',
      },
    },
    {
      name: 'notifyTelegram',
      type: 'checkbox',
      label: 'Присылать новые отзывы в Telegram',
      defaultValue: true,
    },
    {
      name: 'lastRunAt',
      type: 'date',
      label: 'Последний запуск',
      admin: {
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'lastRunStatus',
      type: 'textarea',
      label: 'Итог последнего запуска',
      admin: { readOnly: true },
    },
  ],
}
