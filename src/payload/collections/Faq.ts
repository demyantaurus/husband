import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated, publishedOnly } from '../access'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: {
    singular: 'Вопрос',
    plural: 'Вопросы и ответы',
  },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'order', 'published'],
    group: 'Контент',
    description: 'Блок FAQ на главной и страницах сайта',
  },
  access: {
    read: publishedOnly,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.faq)],
    afterDelete: [revalidateSiteCache(CMS_TAGS.faq)],
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
      label: 'Вопрос',
    },
    {
      name: 'answer',
      type: 'textarea',
      required: true,
      label: 'Ответ',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Порядок',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      label: 'Опубликовано',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
