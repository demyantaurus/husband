import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

async function loadFaq() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'faq',
    where: { published: { equals: true } },
    sort: 'order',
    limit: 50,
  })
  return await withMinOrder(result.docs)
}

export const getFaq = cache(async () => {
  try {
    return await cmsCache(loadFaq, ['faq'], [CMS_TAGS.faq, CMS_TAGS.settings])
  } catch {
    return []
  }
})
