import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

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
  ],
}
