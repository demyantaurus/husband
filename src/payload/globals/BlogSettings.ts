import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

export const BlogSettings: GlobalConfig = {
  slug: 'blog-settings',
  label: 'Блог (страница списка)',
  admin: {
    group: 'Настройки',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'H1',
      defaultValue: 'Блог мастера на час',
    },
    {
      name: 'lead',
      type: 'textarea',
      label: 'Подзаголовок',
      defaultValue:
        'Практичные советы по мелкому ремонту, выбору мастера и подготовке к выезду в Минске.',
    },
  ],
}
