import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { anyone, authenticated } from '../access'
import { slugField } from '../fields/slug'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const ServiceCategories: CollectionConfig = {
  slug: 'service-categories',
  labels: {
    singular: 'Категория услуг',
    plural: 'Категории услуг',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'order'],
    group: 'Контент',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.services)],
    afterDelete: [revalidateSiteCache(CMS_TAGS.services)],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Название',
    },
    slugField(),
    {
      name: 'description',
      type: 'textarea',
      label: 'Краткое описание',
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
  ],
}
