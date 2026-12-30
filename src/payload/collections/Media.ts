import type { CollectionConfig } from 'payload'

import { CMS_TAGS } from '@/shared/api/cms-cache'

import { revalidateSiteCache } from '../hooks/revalidateSiteCache'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Файл',
    plural: 'Медиа',
  },
  admin: {
    group: 'Контент',
    description: 'Изображения для сайта (JPEG, PNG, WebP, GIF)',
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      revalidateSiteCache(CMS_TAGS.services, CMS_TAGS.home, CMS_TAGS.posts, CMS_TAGS.seo),
    ],
    afterDelete: [
      revalidateSiteCache(CMS_TAGS.services, CMS_TAGS.home, CMS_TAGS.posts, CMS_TAGS.seo),
    ],
  },
  upload: {
    staticDir: 'media',
    // No SVG – avoids stored XSS via image uploads
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'tablet',
        width: 1024,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'desktop',
        width: 1920,
        height: undefined,
        position: 'centre',
      },
    ],
    formatOptions: {
      format: 'webp',
      options: {
        quality: 82,
      },
    },
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Альт-текст (для SEO и доступности)',
    },
  ],
}
