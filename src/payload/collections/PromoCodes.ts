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
    defaultColumns: [
      'code',
      'discountPercent',
      'status',
      'orderNumber',
      'lead',
      'usedAt',
      'createdAt',
    ],
    description:
      'Один промокод — одна заявка. При создании заявки код привязывается к номеру заказа; статус «Использован» — когда заявку закрыли.',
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
        description:
          '«Использован» ставится автоматически при статусе заявки «Завершена»',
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
      name: 'orderNumber',
      type: 'text',
      label: 'Номер заявки',
      index: true,
      admin: {
        readOnly: true,
        description: 'Подставляется при привязке к заявке',
      },
    },
    {
      name: 'lead',
      type: 'relationship',
      relationTo: 'leads',
      label: 'Заявка',
      admin: {
        description: 'Одна заявка на промокод. Заполняется при создании заявки с этим кодом',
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
