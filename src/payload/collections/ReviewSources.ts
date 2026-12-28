import type { CollectionBeforeChangeHook, CollectionBeforeDeleteHook, CollectionConfig } from 'payload'

import { detectReviewBoard } from '@/entities/external-review/lib/detectBoard'
import { assertPublicHttpsUrl } from '@/entities/external-review/lib/safeFetch'

import { authenticated } from '../access'

const fillBoardFromUrl: CollectionBeforeChangeHook = ({ data }) => {
  if (!data?.url || typeof data.url !== 'string') return data
  const url = data.url.trim()
  data.url = url
  data.board = detectReviewBoard(url)
  return data
}

const deleteLinkedReviews: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({
    collection: 'external-reviews',
    where: { source: { equals: id } },
    overrideAccess: true,
  })
}

export const ReviewSources: CollectionConfig = {
  slug: 'review-sources',
  labels: {
    singular: 'Страница с отзывами',
    plural: 'Страницы с отзывами',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'board', 'url', 'enabled', 'lastFoundCount', 'lastSyncedAt', 'lastError'],
    group: 'Отзывы с площадок',
    description:
      'Добавьте ссылку на своё объявление или профиль: Куфар, Онлайнер Услуги или другая площадка. Раз в день система проверяет новые отзывы.',
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (typeof data?.url === 'string' && data.url.trim()) {
          assertPublicHttpsUrl(data.url.trim())
        }
        return data
      },
    ],
    beforeChange: [fillBoardFromUrl],
    beforeDelete: [deleteLinkedReviews],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Название',
      admin: {
        description: 'Как показывать в сводке, например «Куфар — мастер на час»',
      },
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      unique: true,
      label: 'Ссылка на объявление или профиль',
      admin: {
        description:
          'Куфар: https://www.kufar.by/item/… или https://www.kufar.by/user/… Онлайнер: https://s.onliner.by/profiles/…',
      },
    },
    {
      name: 'board',
      type: 'select',
      required: true,
      defaultValue: 'other',
      label: 'Площадка',
      options: [
        { label: 'Куфар', value: 'kufar' },
        { label: 'Онлайнер', value: 'onliner' },
        { label: 'Другая площадка', value: 'other' },
      ],
      admin: {
        readOnly: true,
        description: 'Определяется автоматически по ссылке',
        position: 'sidebar',
      },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Проверять эту страницу',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Заметка',
    },
    {
      name: 'baselineCompleted',
      type: 'checkbox',
      label: 'Первичная загрузка выполнена',
      defaultValue: false,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'После первой успешной проверки новые отзывы начинают приходить в бот.',
      },
    },
    {
      name: 'lastSyncedAt',
      type: 'date',
      label: 'Последняя проверка',
      admin: {
        readOnly: true,
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'lastFoundCount',
      type: 'number',
      label: 'Найдено отзывов',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'lastError',
      type: 'text',
      label: 'Ошибка последней проверки',
      admin: { readOnly: true },
    },
  ],
}
