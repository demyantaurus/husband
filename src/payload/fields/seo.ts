import type { Field } from 'payload'

export const seoGroup = (label = 'SEO'): Field => ({
  name: 'seo',
  type: 'group',
  label,
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Заголовок (title)',
      maxLength: 70,
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Описание (description)',
      maxLength: 180,
    },
  ],
})
