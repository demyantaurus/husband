import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

export async function getPosts(limit = 50) {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'posts',
      where: { published: { equals: true } },
      sort: '-publishedAt',
      depth: 1,
      limit,
    })
    return await withMinOrder(result.docs)
  } catch {
    return []
  }
}

export async function getPostBySlug(slug: string) {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'posts',
      where: {
        and: [{ slug: { equals: slug } }, { published: { equals: true } }],
      },
      depth: 1,
      limit: 1,
    })
    return await withMinOrder(result.docs[0] || null)
  } catch {
    return null
  }
}
