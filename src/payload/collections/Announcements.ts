import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated, publishedOnly } from '../access'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  labels: {
    singular: 'Сообщение',
    plural: 'Сообщения (баннер)',
  },
  admin: {
    useAsTitle: 'message',
    defaultColumns: ['message', 'tone', 'order', 'published'],
    description:
      'Всплывающие акционные и информационные сообщения вверху сайта. Закрытие сохраняется в браузере посетителя.',
    group: 'Контент',
  },
  access: {
    read: publishedOnly,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.announcements)],
    afterDelete: [revalidateSiteCache(CMS_TAGS.announcements)],
  },
  fields: [
    {
      name: 'message',
      type: 'text',
      required: true,
      label: 'Текст сообщения',
    },
    {
      name: 'badge',
      type: 'text',
      label: 'Бейдж',
      admin: {
        description: 'Короткий ярлык слева, например «Акция» или «Важно»',
      },
    },
    {
      name: 'tone',
      type: 'select',
      label: 'Тип',
      defaultValue: 'promo',
      options: [
        { label: 'Акция', value: 'promo' },
        { label: 'Информация', value: 'info' },
      ],
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'linkHref',
      type: 'text',
      label: 'Ссылка (необязательно)',
      admin: {
        description: 'Внутренний путь (/prices) или полный URL',
      },
    },
    {
      name: 'linkLabel',
      type: 'text',
      label: 'Текст ссылки',
      defaultValue: 'Подробнее',
    },
    {
      name: 'dismissible',
      type: 'checkbox',
      label: 'Можно закрыть',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Порядок',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Меньше число — выше приоритет. Показывается одно активное сообщение.',
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      label: 'Опубликовано',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'startsAt',
      type: 'date',
      label: 'Начало показа',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'endsAt',
      type: 'date',
      label: 'Конец показа',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
}
