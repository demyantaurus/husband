import type { GlobalConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated } from '../access'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Настройки сайта',
  admin: {
    group: 'Настройки',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.settings)],
  },
  fields: [
    {
      name: 'phone',
      type: 'text',
      label: 'Телефон',
      defaultValue: '+375 (29) 000-00-00',
    },
    {
      name: 'phoneHref',
      type: 'text',
      label: 'Телефон для ссылки',
      admin: {
        description: 'Формат tel: для Беларуси, например +375291234567',
      },
      defaultValue: '+375290000000',
    },
    {
      name: 'whatsapp',
      type: 'text',
      label: 'WhatsApp (ссылка или номер)',
    },
    {
      name: 'telegram',
      type: 'text',
      label: 'Telegram (ссылка или @username)',
    },
    {
      name: 'email',
      type: 'email',
      label: 'Email',
      defaultValue: 'info@masterna-chas.by',
    },
    {
      name: 'address',
      type: 'text',
      label: 'Адрес / точка выезда',
    },
    {
      name: 'workHours',
      type: 'text',
      label: 'Часы работы',
      defaultValue: 'Пн–Вс 8:00–22:00',
    },
    {
      name: 'serviceArea',
      type: 'textarea',
      label: 'Зона выезда',
      defaultValue:
        'Минск и Минский р-н. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.',
    },
    {
      name: 'minOrderPrice',
      type: 'number',
      label: 'Минимальная стоимость заказа, руб.',
      defaultValue: 50,
      min: 0,
      admin: {
        step: 1,
        description:
          'Минимальная стоимость выезда по Минску. Подставляется на сайте автоматически, в том числе в текстах вида «Минск от 50 руб.». В своих текстах можно писать {мин} руб.',
      },
    },
    {
      name: 'legalName',
      type: 'text',
      label: 'Юр. лицо / ИП',
    },
    {
      name: 'inn',
      type: 'text',
      label: 'ИНН',
    },
    {
      type: 'group',
      name: 'nailPromo',
      label: 'Игра «забей гвоздь» (промокод)',
      admin: {
        description:
          'Клиент кликает по молотку на главной, забивает гвоздь и получает уникальный промокод.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Включено',
          defaultValue: true,
        },
        {
          name: 'discountPercent',
          type: 'number',
          label: 'Скидка по промокоду, %',
          required: true,
          defaultValue: 10,
          min: 1,
          max: 50,
          admin: {
            step: 1,
            description: 'Процент скидки, который попадёт в выданный промокод',
          },
        },
        {
          name: 'hitsRequired',
          type: 'number',
          label: 'Ударов до забитого гвоздя',
          required: true,
          defaultValue: 5,
          min: 3,
          max: 12,
          admin: {
            step: 1,
            description: 'Сколько раз нужно кликнуть по молотку',
          },
        },
      ],
    },
    {
      type: 'group',
      name: 'loyaltyDiscount',
      label: 'Накопительные скидки',
      admin: {
        description:
          'Скидка постоянным клиентам по числу закрытых (статус «Завершена») заказов. На заявке берётся большая из промокода и накопительной.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Включено',
          defaultValue: true,
        },
        {
          name: 'tiers',
          type: 'array',
          label: 'Пороги скидок',
          labels: {
            singular: 'Порог',
            plural: 'Пороги',
          },
          admin: {
            description:
              'Например: от 3 закрытых → 5%, от 5 → 7%, от 10 → 10%. Учитывается наибольший подходящий порог.',
            initCollapsed: false,
          },
          fields: [
            {
              name: 'minClosedOrders',
              type: 'number',
              label: 'Закрытых заказов от',
              required: true,
              min: 1,
              defaultValue: 3,
              admin: {
                step: 1,
                width: '50%',
              },
            },
            {
              name: 'discountPercent',
              type: 'number',
              label: 'Скидка, %',
              required: true,
              min: 1,
              max: 100,
              defaultValue: 5,
              admin: {
                step: 1,
                width: '50%',
              },
            },
          ],
          defaultValue: [
            { minClosedOrders: 3, discountPercent: 5 },
            { minClosedOrders: 5, discountPercent: 7 },
            { minClosedOrders: 10, discountPercent: 10 },
          ],
        },
      ],
    },
  ],
}
