import type { GlobalConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated } from '../access'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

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
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.blog)],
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
