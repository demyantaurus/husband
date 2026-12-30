import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

async function loadServices(limit: number) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'services',
    where: { published: { equals: true } },
    sort: 'order',
    depth: 2,
    limit,
  })
  return await withMinOrder(result.docs)
}

export const getServices = cache(async (limit = 100) => {
  try {
    return await cmsCache(() => loadServices(limit), ['services', String(limit)], [
      CMS_TAGS.services,
      CMS_TAGS.settings,
    ])
  } catch {
    return []
  }
})

async function loadServiceBySlug(slug: string) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'services',
    where: {
      and: [{ slug: { equals: slug } }, { published: { equals: true } }],
    },
    depth: 2,
    limit: 1,
  })
  return await withMinOrder(result.docs[0] ?? null)
}

export const getServiceBySlug = cache(async (slug: string) => {
  try {
    return await cmsCache(
      () => loadServiceBySlug(slug),
      ['service-by-slug', slug],
      [CMS_TAGS.services, CMS_TAGS.settings],
    )
  } catch {
    return null
  }
})

async function loadServiceCategories() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'service-categories',
    sort: 'order',
    limit: 50,
  })
  return await withMinOrder(result.docs)
}

export const getServiceCategories = cache(async () => {
  try {
    return await cmsCache(loadServiceCategories, ['service-categories'], [
      CMS_TAGS.services,
      CMS_TAGS.settings,
    ])
  } catch {
    return []
  }
})
