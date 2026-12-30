import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { authenticated, publishedOnly } from '../access'
import { seoGroup } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: {
    singular: 'Статья',
    plural: 'Блог',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'published', 'publishedAt', 'updatedAt'],
    description: 'Статьи блога. На сайте видны только опубликованные.',
    group: 'Контент',
  },
  access: {
    read: publishedOnly,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.posts)],
    afterDelete: [revalidateSiteCache(CMS_TAGS.posts)],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Заголовок',
    },
    slugField(),
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      label: 'Краткое описание',
      maxLength: 220,
      admin: {
        description: 'Для карточки списка и meta description, если SEO-description пустое.',
      },
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      label: 'Текст статьи',
      admin: {
        description:
          'Простой текст: абзацы через пустую строку, заголовки с ## , списки со строк, начинающихся на - ',
        rows: 24,
      },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'Обложка desktop / web',
    },
    {
      name: 'coverMobile',
      type: 'upload',
      relationTo: 'media',
      label: 'Обложка mobile',
      admin: {
        description: 'Если пусто – на мобильном используется desktop-обложка.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Дата публикации',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      label: 'Опубликовано',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    seoGroup(),
  ],
  timestamps: true,
}
