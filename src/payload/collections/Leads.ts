import type { CollectionConfig } from 'payload'

import { CONTACT_METHODS } from '@/entities/lead/model/contactMethod'
import { ORDER_SOURCES } from '@/entities/lead/model/orderSource'

import { authenticated } from '../access'
import {
  applyLeadPromoPricing,
  linkPromoAfterLeadCreate,
  markPromoUsedOnLeadDone,
} from '../hooks/applyLeadPromoPricing'
import { notifyLeadTelegramHook } from '../hooks/notifyLeadTelegram'
import { recordLeadHistory } from '../hooks/recordLeadHistory'
import {
  syncLeadCustomerAfterChange,
  syncLeadCustomerBeforeChange,
} from '../hooks/syncLeadCustomer'
import { validateLeadDone } from '../hooks/validateLeadDone'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: {
    singular: 'Заявка',
    plural: 'Заявки',
  },
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: [
      'orderNumber',
      'name',
      'phone',
      'contactMethod',
      'assignee',
      'orderSource',
      'status',
      'finalAmount',
      'actualAmount',
      'createdAt',
    ],
    description: 'Заявки с сайта. При создании уходит уведомление в Telegram (если заданы env).',
    group: 'Клиенты',
  },
  access: {
    read: authenticated,
    update: authenticated,
    delete: authenticated,
    create: authenticated,
  },
  hooks: {
    beforeChange: [syncLeadCustomerBeforeChange, applyLeadPromoPricing, validateLeadDone],
    afterChange: [
      async (args) => {
        await linkPromoAfterLeadCreate(args)
        await markPromoUsedOnLeadDone(args)
        if (!args.context?.skipCustomerHook) {
          await syncLeadCustomerAfterChange(args)
        }
        if (!args.context?.skipTelegramHook) {
          await notifyLeadTelegramHook(args)
        }
        if (!args.context?.skipHistoryHook) {
          return recordLeadHistory(args)
        }
        return args.doc
      },
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      label: 'Номер заказа',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Уникальный номер, присваивается автоматически',
      },
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Имя',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      label: 'Телефон',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'contactMethod',
          type: 'select',
          label: 'Способ связи',
          defaultValue: 'phone',
          options: [...CONTACT_METHODS],
          admin: {
            width: '50%',
            description: 'Как клиент предпочитает связаться',
          },
        },
        {
          name: 'email',
          type: 'email',
          label: 'Почта клиента',
          admin: {
            width: '50%',
            condition: (_, siblingData) =>
              siblingData?.contactMethod === 'email' || Boolean(siblingData?.email),
          },
        },
      ],
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      label: 'Заказчик',
      admin: {
        position: 'sidebar',
        description: 'Карточка заказчика создаётся автоматически по телефону',
      },
    },
    {
      name: 'assignee',
      type: 'relationship',
      relationTo: 'users',
      label: 'Исполнитель',
      index: true,
      filterOptions: {
        role: {
          equals: 'master',
        },
      },
      admin: {
        position: 'sidebar',
        description: 'Мастер, который выполняет заказ. Пользователи с ролью «Мастер».',
      },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Услуга',
    },
    {
      name: 'address',
      type: 'text',
      label: 'Адрес',
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'Комментарий',
    },
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Фото от клиента',
      maxRows: 3,
    },
    {
      name: 'orderSource',
      type: 'select',
      label: 'Источник заказа',
      required: true,
      defaultValue: 'website',
      options: [...ORDER_SOURCES],
      admin: {
        position: 'sidebar',
        description: 'Откуда пришёл клиент',
      },
    },
    {
      name: 'sourcePage',
      type: 'text',
      label: 'Страница сайта',
      admin: {
        readOnly: true,
        description: 'URL страницы, с которой отправили заявку (только для источника «Сайт»)',
      },
    },
    {
      type: 'collapsible',
      label: 'Стоимость и промокод',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'promoCode',
              type: 'text',
              label: 'Промокод',
              admin: {
                description: 'Введите код (например ТУК42) и сохраните — скидка применится сама',
                width: '50%',
              },
            },
            {
              name: 'promo',
              type: 'relationship',
              relationTo: 'promo-codes',
              label: 'Запись промокода',
              admin: {
                width: '50%',
                description: 'Или выберите из списка. При сохранении код прикрепится к заказу',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'quotedPrice',
              type: 'number',
              label: 'Цена до скидки, руб.',
              min: 0,
              admin: {
                description: 'Базовая стоимость работ (предчек)',
                width: '33%',
                step: 1,
              },
            },
            {
              name: 'discountPercent',
              type: 'number',
              label: 'Скидка, %',
              min: 0,
              max: 100,
              admin: {
                description: 'Большая из промокода, накопительной и скидки за приложение',
                width: '33%',
                step: 1,
                readOnly: true,
              },
            },
            {
              name: 'discountAmount',
              type: 'number',
              label: 'Сумма скидки, руб.',
              min: 0,
              admin: {
                description: 'Считается автоматически',
                width: '34%',
                step: 0.01,
                readOnly: true,
                components: {
                  Field: '/payload/admin/LeadDiscountAmountField#LeadDiscountAmountField',
                },
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'loyaltyDiscountPercent',
              type: 'number',
              label: 'Накопительная, %',
              min: 0,
              max: 100,
              admin: {
                description: 'По числу закрытых заказов заказчика',
                width: '33%',
                step: 1,
                readOnly: true,
              },
            },
            {
              name: 'discountSource',
              type: 'select',
              label: 'Источник скидки',
              options: [
                { label: 'Нет', value: 'none' },
                { label: 'Промокод', value: 'promo' },
                { label: 'Накопительная', value: 'loyalty' },
                { label: 'Приложение (PWA)', value: 'pwa' },
              ],
              admin: {
                width: '33%',
                readOnly: true,
              },
            },
            {
              name: 'finalAmount',
              type: 'number',
              label: 'К оплате со скидкой, руб.',
              min: 0,
              admin: {
                description: 'Цена до скидки − сумма скидки',
                width: '34%',
                step: 0.01,
                readOnly: true,
              },
            },
          ],
        },
        {
          name: 'actualAmount',
          type: 'number',
          label: 'Факт оплачено, руб.',
          min: 0,
          admin: {
            description: 'Обязательно для статуса «Завершена»',
            step: 1,
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      defaultValue: 'new',
      required: true,
      options: [
        { label: 'Новая', value: 'new' },
        { label: 'В работе', value: 'in_progress' },
        { label: 'Завершена', value: 'done' },
        { label: 'Спам', value: 'spam' },
      ],
      admin: {
        position: 'sidebar',
        description: '«Завершена» — только после указания факта оплаты',
      },
    },
    {
      name: 'adminNotes',
      type: 'textarea',
      label: 'Заметки менеджера',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'telegramSentAt',
      type: 'date',
      label: 'Отправлено в Telegram',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'telegramError',
      type: 'text',
      label: 'Ошибка Telegram',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'resendTelegram',
      type: 'checkbox',
      label: 'Отправить в Telegram снова',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Включите и сохраните заявку для повторной отправки.',
      },
    },
    {
      name: 'changeHistory',
      type: 'array',
      label: 'История изменений',
      labels: {
        singular: 'Запись',
        plural: 'История изменений',
      },
      admin: {
        readOnly: true,
        description: 'Кто и что менял по заявке',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'at',
          type: 'date',
          label: 'Когда',
          required: true,
          admin: {
            date: { pickerAppearance: 'dayAndTime' },
            width: '33%',
          },
        },
        {
          name: 'actorName',
          type: 'text',
          label: 'Кто',
          required: true,
          admin: {
            width: '33%',
          },
        },
        {
          name: 'actor',
          type: 'relationship',
          relationTo: 'users',
          label: 'Пользователь',
          admin: {
            width: '34%',
            readOnly: true,
          },
        },
        {
          name: 'summary',
          type: 'text',
          label: 'Кратко',
          required: true,
        },
        {
          name: 'details',
          type: 'textarea',
          label: 'Подробности',
        },
      ],
    },
  ],
  timestamps: true,
}
