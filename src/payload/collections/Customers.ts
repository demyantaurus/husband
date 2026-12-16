import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { syncBlacklistFromCustomer } from '@/entities/blacklist/api/syncBlacklist'
import { refreshCustomerStats } from '@/entities/customer/api/upsertCustomer'
import { normalizeByPhone } from '@/shared/lib/phone-by'
import { phoneMatchKey } from '@/shared/lib/phone-match'

import { authenticated } from '../access'

const afterCustomerChange: CollectionAfterChangeHook = async ({ doc, req, context }) => {
  if (!context?.skipBlacklistSync) {
    try {
      await syncBlacklistFromCustomer(req.payload, {
        phone: String(doc.phone || ''),
        name: doc.name,
        status: String(doc.status || 'regular'),
        blacklistReason: doc.blacklistReason,
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Failed to sync customer blacklist status' })
    }
  }

  if (!context?.skipCustomerStatsHook) {
    try {
      await refreshCustomerStats(req.payload, doc.id)
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Failed to refresh customer stats on save' })
    }
  }

  return doc
}

export const Customers: CollectionConfig = {
  slug: 'customers',
  labels: {
    singular: 'Заказчик',
    plural: 'Заказчики',
  },
  admin: {
    useAsTitle: 'displayName',
    defaultColumns: [
      'displayName',
      'phone',
      'status',
      'orderCount',
      'closedOrderCount',
      'reviewCount',
      'lastOrderAt',
      'updatedAt',
    ],
    description:
      'Карточки заказчиков: обычный / VIP / чёрный список, история заявок и отзывов. Накопительная скидка — по числу закрытых заказов (настройки сайта).',
    group: 'Клиенты',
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
        if (!data) return data
        if (data.phone) {
          const normalized = normalizeByPhone(String(data.phone))
          if (normalized) data.phone = normalized
          data.phoneKey = phoneMatchKey(String(data.phone))
        }
        const name = typeof data.name === 'string' ? data.name.trim() : ''
        data.displayName = name || data.phone || 'Заказчик'
        return data
      },
    ],
    afterChange: [afterCustomerChange],
  },
  fields: [
    {
      name: 'displayName',
      type: 'text',
      label: 'Отображаемое имя',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      unique: true,
      label: 'Телефон',
      admin: {
        description: 'Основной ключ заказчика',
      },
    },
    {
      name: 'phoneKey',
      type: 'text',
      unique: true,
      index: true,
      label: 'Ключ телефона',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Служебное поле для сопоставления номеров',
      },
    },
    {
      name: 'name',
      type: 'text',
      label: 'Имя',
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус заказчика',
      defaultValue: 'regular',
      required: true,
      options: [
        { label: 'Обычный', value: 'regular' },
        { label: 'VIP', value: 'vip' },
        { label: 'Чёрный список', value: 'blacklisted' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Чёрный список: новые заявки → «Спам», предупреждение в Telegram. VIP — метка в Telegram.',
      },
    },
    {
      name: 'blacklistReason',
      type: 'textarea',
      label: 'Причина чёрного списка',
      admin: {
        position: 'sidebar',
        condition: (_, siblingData) => siblingData?.status === 'blacklisted',
        description: 'Попадёт в Telegram при новой заявке с этого телефона',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Заметки',
    },
    {
      name: 'orderCount',
      type: 'number',
      label: 'Заявок',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'closedOrderCount',
      type: 'number',
      label: 'Закрытых заказов',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Статус «Завершена» — от этого считается накопительная скидка',
      },
    },
    {
      name: 'reviewCount',
      type: 'number',
      label: 'Отзывов',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'lastOrderAt',
      type: 'date',
      label: 'Последняя заявка',
      admin: {
        readOnly: true,
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'orders',
      type: 'join',
      collection: 'leads',
      on: 'customer',
      label: 'История заказов',
      admin: {
        defaultColumns: [
          'orderNumber',
          'orderSource',
          'status',
          'quotedPrice',
          'actualAmount',
          'createdAt',
        ],
        description: 'Все заявки этого заказчика (дата и время создания)',
      },
    },
    {
      name: 'reviews',
      type: 'join',
      collection: 'reviews',
      on: 'customer',
      label: 'Отзывы',
      admin: {
        defaultColumns: ['authorName', 'rating', 'published', 'reviewedAt', 'createdAt'],
        description: 'Отзывы заказчика – откройте запись для полного текста',
      },
    },
  ],
  timestamps: true,
}
