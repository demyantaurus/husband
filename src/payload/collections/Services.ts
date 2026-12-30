import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated, publishedOnly } from '../access'
import { seoGroup } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'Услуга',
    plural: 'Услуги',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'priceFrom', 'published', 'updatedAt'],
    group: 'Контент',
  },
  access: {
    read: publishedOnly,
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
      name: 'category',
      type: 'relationship',
      relationTo: 'service-categories',
      required: true,
      label: 'Категория',
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      required: true,
      label: 'Краткое описание',
      maxLength: 220,
    },
    {
      name: 'description',
      type: 'richText',
      label: 'Полное описание',
    },
    {
      name: 'priceFrom',
      type: 'number',
      required: true,
      label: 'Цена от (руб.)',
      admin: {
        description: 'Ориентир «от» в белорусских рублях. Итог согласуем до старта.',
      },
      min: 0,
    },
    {
      name: 'duration',
      type: 'text',
      label: 'Срок / длительность',
      admin: {
        description: 'Например: от 1 часа',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Фото desktop / web',
      admin: {
        description: 'Основной кадр для карточек и страницы услуги на больших экранах.',
      },
    },
    {
      name: 'imageMobile',
      type: 'upload',
      relationTo: 'media',
      label: 'Фото mobile',
      admin: {
        description: 'Отдельный кроп для телефонов. Если пусто – показывается desktop.',
      },
    },
    {
      name: 'gallery',
      type: 'array',
      label: 'Галерея',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: 'Desktop',
        },
        {
          name: 'imageMobile',
          type: 'upload',
          relationTo: 'media',
          label: 'Mobile (опционально)',
        },
      ],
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
    seoGroup(),
  ],
}
