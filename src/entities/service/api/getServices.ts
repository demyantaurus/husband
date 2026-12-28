import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

export async function getServices() {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'services',
      where: { published: { equals: true } },
      sort: 'order',
      depth: 2,
      limit: 100,
    })
    return await withMinOrder(result.docs)
  } catch {
    return []
  }
}

export async function getServiceBySlug(slug: string) {
  try {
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
  } catch {
    return null
  }
}

export async function getServiceCategories() {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'service-categories',
      sort: 'order',
      limit: 50,
    })
    return await withMinOrder(result.docs)
  } catch {
    return []
  }
}
