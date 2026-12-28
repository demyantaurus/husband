import { cache } from 'react'

import { applyMinOrderDeep, resolveMinOrder } from '@/shared/config/pricing'

import { getPayloadClient } from './payload'

export const getMinOrder = cache(async (): Promise<number> => {
  try {
    const payload = await getPayloadClient()
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      select: { minOrderPrice: true },
    })
    return resolveMinOrder(settings.minOrderPrice)
  } catch {
    return resolveMinOrder()
  }
})

export async function withMinOrder<T>(content: T): Promise<T> {
  return applyMinOrderDeep(content, await getMinOrder())
}
