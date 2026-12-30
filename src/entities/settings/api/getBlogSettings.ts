import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
import { getPayloadClient } from '@/shared/api/payload'

export const defaultBlogSettings = {
  title: 'Блог мастера на час',
  lead: 'Практичные советы по мелкому ремонту, выбору мастера и подготовке к выезду в Минске.',
}

async function loadBlogSettings() {
  const payload = await getPayloadClient()
  return await payload.findGlobal({ slug: 'blog-settings' })
}

export const getBlogSettings = cache(async () => {
  try {
    return await cmsCache(loadBlogSettings, ['blog-settings'], [CMS_TAGS.blog])
  } catch {
    return defaultBlogSettings
  }
})
