import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

export const PromoCodes: CollectionConfig = {
  slug: 'promo-codes',
  labels: {
    singular: 'Промокод',
    plural: 'Промокоды',
  },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'discountPercent', 'status', 'usedAt', 'createdAt'],
    description:
      'Промокоды из игры «забей гвоздь» на главной. Размер скидки задаётся в «Настройки сайта».',
    group: 'Клиенты',
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      label: 'Код',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'Короткий запоминающийся код, например ТУК42',
      },
    },
    {
      name: 'discountPercent',
      type: 'number',
      label: 'Скидка, %',
      required: true,
      min: 1,
      max: 100,
      admin: {
        step: 1,
      },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      required: true,
      defaultValue: 'unused',
      options: [
        { label: 'Не использован', value: 'unused' },
        { label: 'Использован', value: 'used' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'usedAt',
      type: 'date',
      label: 'Когда использован',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        condition: (_, siblingData) => siblingData?.status === 'used',
      },
    },
    {
      name: 'lead',
      type: 'relationship',
      relationTo: 'leads',
      label: 'Заявка',
      admin: {
        description: 'Заявка, в которой применили промокод',
      },
    },
    {
      name: 'clientToken',
      type: 'text',
      label: 'Токен браузера',
      index: true,
      admin: {
        readOnly: true,
        description: 'Служебное поле: один промокод на браузер',
      },
    },
  ],
  timestamps: true,
}
