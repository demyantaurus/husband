import { getPayloadClient } from '@/shared/api/payload'

export async function getFaq() {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'faq',
      where: { published: { equals: true } },
      sort: 'order',
      limit: 50,
    })
    return result.docs
  } catch {
    return []
  }
}
