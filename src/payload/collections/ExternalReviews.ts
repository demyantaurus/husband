import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

export const ExternalReviews: CollectionConfig = {
  slug: 'external-reviews',
  labels: {
    singular: 'Отзыв с площадки',
    plural: 'Отзывы с площадок',
  },
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'board', 'rating', 'source', 'reviewedAt', 'firstSeenAt'],
    group: 'Отзывы с площадок',
    description:
      'Отзывы, собранные с Куфара, Онлайнера и других площадок. Нужны для анализа, на сайт сами не публикуются.',
  },
  access: {
    read: authenticated,
    create: () => false,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'authorName',
      type: 'text',
      required: true,
      label: 'Автор',
    },
    {
      name: 'text',
      type: 'textarea',
      required: true,
      label: 'Текст',
    },
    {
      name: 'rating',
      type: 'number',
      min: 0,
      max: 5,
      label: 'Оценка',
    },
    {
      name: 'board',
      type: 'select',
      required: true,
      label: 'Площадка',
      options: [
        { label: 'Куфар', value: 'kufar' },
        { label: 'Онлайнер', value: 'onliner' },
        { label: 'Другая площадка', value: 'other' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'source',
      type: 'relationship',
      relationTo: 'review-sources',
      required: true,
      label: 'Страница',
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewedAt',
      type: 'date',
      label: 'Дата отзыва',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'reviewUrl',
      type: 'text',
      label: 'Ссылка на отзыв',
    },
    {
      name: 'listingTitle',
      type: 'text',
      label: 'Объявление / заказ',
    },
    {
      name: 'fingerprint',
      type: 'text',
      required: true,
      unique: true,
      label: 'Ключ уникальности',
      admin: { hidden: true },
    },
    {
      name: 'firstSeenAt',
      type: 'date',
      label: 'Когда заметили',
      admin: {
        readOnly: true,
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'notifiedAt',
      type: 'date',
      label: 'Уведомление в Telegram',
      admin: {
        readOnly: true,
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
  timestamps: true,
}
