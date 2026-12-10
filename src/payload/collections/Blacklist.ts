import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { syncCustomerFromBlacklist } from '@/entities/blacklist/api/syncBlacklist'
import { normalizeByPhone } from '@/shared/lib/phone-by'

import { authenticated } from '../access'

const afterBlacklistChange: CollectionAfterChangeHook = async ({ doc, req, context }) => {
  if (context?.skipCustomerBlacklistSync) return doc
  try {
    await syncCustomerFromBlacklist(req.payload, {
      phone: String(doc.phone || ''),
      name: doc.name,
      reason: doc.reason,
      active: doc.active,
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to sync blacklist → customer status' })
  }
  return doc
}

export const Blacklist: CollectionConfig = {
  slug: 'blacklist',
  labels: {
    singular: 'В чёрном списке',
    plural: 'Чёрный список',
  },
  admin: {
    useAsTitle: 'phone',
    defaultColumns: ['phone', 'name', 'reason', 'active', 'updatedAt'],
    description:
      'Заказчики по номеру телефона. Новые заявки с этих номеров помечаются как «Спам», в Telegram приходит предупреждение. Можно также выставить статус в карточке заказчика.',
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
        if (!data?.phone) return data
        const normalized = normalizeByPhone(String(data.phone))
        if (normalized) data.phone = normalized
        return data
      },
    ],
    afterChange: [afterBlacklistChange],
  },
  fields: [
    {
      name: 'phone',
      type: 'text',
      required: true,
      unique: true,
      label: 'Телефон',
      admin: {
        description: 'Формат Беларуси, например +375 (29) 123-45-67',
      },
    },
    {
      name: 'name',
      type: 'text',
      label: 'Имя / пометка',
    },
    {
      name: 'reason',
      type: 'textarea',
      label: 'Причина',
      admin: {
        description: 'Почему в чёрном списке – увидите в Telegram при новой заявке',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Активен',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
