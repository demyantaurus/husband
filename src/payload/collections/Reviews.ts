import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import {
  refreshCustomerStats,
  upsertCustomerFromLead,
} from '@/entities/customer/api/upsertCustomer'
import { normalizeByPhone } from '@/shared/lib/phone-by'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated, publishedOnly } from '../access'
import { notifyReviewTelegramHook } from '../hooks/notifyReviewTelegram'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

const syncReviewCustomerBeforeChange: CollectionBeforeChangeHook = async ({ data, req }) => {
  if (!data?.phone) return data

  const normalized = normalizeByPhone(String(data.phone))
  if (normalized) data.phone = normalized

  try {
    const customer = await upsertCustomerFromLead(req.payload, {
      phone: String(data.phone),
      name: typeof data.authorName === 'string' ? data.authorName : null,
    })
    if (customer) data.customer = customer.id
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to link review to customer' })
  }

  return data
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: {
    singular: 'Отзыв',
    plural: 'Отзывы',
  },
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: [
      'authorName',
      'phone',
      'customer',
      'rating',
      'published',
      'telegramSentAt',
      'reviewedAt',
    ],
    description:
      'Отзывы только от клиентов с заявкой по телефону. Приходят неопубликованными — включите «Опубликовано», чтобы показать на сайте.',
    group: 'Клиенты',
  },
  access: {
    read: publishedOnly,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [syncReviewCustomerBeforeChange],
    afterChange: [
      async (args) => {
        const customerId =
          typeof args.doc.customer === 'object' && args.doc.customer
            ? args.doc.customer.id
            : args.doc.customer
        if (customerId && !args.context?.skipCustomerHook) {
          try {
            await refreshCustomerStats(args.req.payload, customerId)
          } catch (error) {
            args.req.payload.logger.error({
              err: error,
              msg: 'Failed to refresh customer stats after review',
            })
          }
        }
        if (args.context?.skipTelegramHook) return args.doc
        return notifyReviewTelegramHook(args)
      },
      revalidateSiteCache(CMS_TAGS.reviews),
    ],
    afterDelete: [revalidateSiteCache(CMS_TAGS.reviews)],
  },
  fields: [
    {
      name: 'authorName',
      type: 'text',
      required: true,
      label: 'Имя',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      defaultValue: '',
      label: 'Телефон',
      admin: {
        description: 'Проверяется наличие заявки по этому номеру',
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      label: 'Заказчик',
      admin: {
        position: 'sidebar',
        description: 'Связывается автоматически по телефону',
      },
    },
    {
      name: 'location',
      type: 'text',
      label: 'Район / город',
    },
    {
      name: 'text',
      type: 'textarea',
      required: true,
      label: 'Текст отзыва',
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      label: 'Оценка',
      defaultValue: 5,
    },
    {
      name: 'reviewedAt',
      type: 'date',
      label: 'Дата отзыва',
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: 'Фото',
    },
    {
      name: 'sourcePage',
      type: 'text',
      label: 'Страница-источник',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      label: 'Опубликовано',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Без галочки отзыв не виден на сайте.',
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
        description: 'Включите и сохраните отзыв для повторной отправки.',
      },
    },
  ],
  timestamps: true,
}
