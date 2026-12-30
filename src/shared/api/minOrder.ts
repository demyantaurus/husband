import { cache } from 'react'

import { applyMinOrderDeep, resolveMinOrder } from '@/shared/config/pricing'

import { cmsCache, CMS_TAGS } from './cms-cache'
import { getPayloadClient } from './payload'

async function loadMinOrder(): Promise<number> {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    select: { minOrderPrice: true },
  })
  return resolveMinOrder(settings.minOrderPrice)
}

export const getMinOrder = cache(async (): Promise<number> => {
  try {
    return await cmsCache(loadMinOrder, ['min-order'], [CMS_TAGS.settings])
  } catch {
    return resolveMinOrder()
  }
})

export async function withMinOrder<T>(content: T): Promise<T> {
  return applyMinOrderDeep(content, await getMinOrder())
}
