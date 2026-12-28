import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

export const PushSubscriptions: CollectionConfig = {
  slug: 'push-subscriptions',
  labels: {
    singular: 'Подписчик',
    plural: 'Подписчики уведомлений',
  },
  admin: {
    useAsTitle: 'browser',
    defaultColumns: ['os', 'browser', 'isPwa', 'lastSeenAt', 'createdAt'],
    description: 'Устройства, на которых посетители включили push-уведомления.',
    group: 'Уведомления',
  },
  access: {
    read: authenticated,
    create: () => false,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'endpoint',
      type: 'text',
      required: true,
      unique: true,
      label: 'Адрес подписки',
      admin: { readOnly: true },
    },
    {
      name: 'p256dh',
      type: 'text',
      required: true,
      admin: { hidden: true },
    },
    {
      name: 'auth',
      type: 'text',
      required: true,
      admin: { hidden: true },
    },
    {
      type: 'row',
      fields: [
        { name: 'os', type: 'text', label: 'Система', admin: { readOnly: true } },
        { name: 'browser', type: 'text', label: 'Браузер', admin: { readOnly: true } },
      ],
    },
    {
      name: 'isPwa',
      type: 'checkbox',
      label: 'Установленное приложение',
      defaultValue: false,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'lastSeenAt',
      type: 'date',
      label: 'Последний визит',
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  timestamps: true,
}
