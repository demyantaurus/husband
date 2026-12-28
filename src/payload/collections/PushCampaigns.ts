import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

const serverOnly = {
  create: () => false,
  update: () => false,
}

const resetOnDuplicate = (value: unknown) => ({ beforeDuplicate: [() => value] })

export const PushCampaigns: CollectionConfig = {
  slug: 'push-campaigns',
  labels: {
    singular: 'Push-уведомление',
    plural: 'Push-уведомления',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'sentCount', 'failedCount', 'sentAt'],
    description:
      'Сохраните уведомление и нажмите «Отправить». Его получат все, кто включил уведомления на сайте или в приложении.',
    group: 'Уведомления',
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 80,
      label: 'Заголовок',
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 240,
      label: 'Текст',
    },
    {
      name: 'url',
      type: 'text',
      label: 'Ссылка при нажатии',
      defaultValue: '/',
      validate: (value: string | null | undefined) => {
        if (!value) return true
        if (value.startsWith('/') && !value.startsWith('//')) return true
        if (/^https:\/\//i.test(value)) return true
        return 'Укажите путь на сайте (/prices) или адрес с https://'
      },
      admin: { description: 'Путь на сайте, например /prices, или полный адрес https://' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Картинка (необязательно)',
      admin: { description: 'Показывается в Chrome, Edge и других браузерах на Android и Windows' },
    },
    {
      name: 'audience',
      type: 'select',
      required: true,
      defaultValue: 'all',
      label: 'Получатели',
      options: [
        { label: 'Все подписчики', value: 'all' },
        { label: 'Только установленное приложение', value: 'pwa' },
        { label: 'Только браузер', value: 'browser' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'ttlHours',
      type: 'number',
      defaultValue: 24,
      min: 1,
      max: 672,
      label: 'Срок доставки, ч',
      admin: {
        position: 'sidebar',
        description: 'Сколько ждать, если устройство получателя выключено',
      },
    },
    {
      name: 'send',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '/payload/admin/PushSendField#PushSendField' },
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      label: 'Статус',
      access: serverOnly,
      hooks: resetOnDuplicate('draft'),
      options: [
        { label: 'Черновик', value: 'draft' },
        { label: 'Отправляется', value: 'sending' },
        { label: 'Отправлено', value: 'sent' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'sentCount',
      type: 'number',
      defaultValue: 0,
      label: 'Доставлено',
      access: serverOnly,
      hooks: resetOnDuplicate(0),
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'failedCount',
      type: 'number',
      defaultValue: 0,
      label: 'Ошибки',
      access: serverOnly,
      hooks: resetOnDuplicate(0),
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'removedCount',
      type: 'number',
      defaultValue: 0,
      label: 'Удалено устаревших подписок',
      access: serverOnly,
      hooks: resetOnDuplicate(0),
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'sentAt',
      type: 'date',
      label: 'Отправлено',
      access: serverOnly,
      hooks: resetOnDuplicate(null),
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  timestamps: true,
}
