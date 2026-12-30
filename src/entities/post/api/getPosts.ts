import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

async function loadPosts(limit: number) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { published: { equals: true } },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return await withMinOrder(result.docs)
}

export const getPosts = cache(async (limit = 50) => {
  try {
    return await cmsCache(() => loadPosts(limit), ['posts', String(limit)], [
      CMS_TAGS.posts,
      CMS_TAGS.settings,
    ])
  } catch {
    return []
  }
})

async function loadPostBySlug(slug: string) {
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
}

export const getPostBySlug = cache(async (slug: string) => {
  try {
    return await cmsCache(() => loadPostBySlug(slug), ['post-by-slug', slug], [
      CMS_TAGS.posts,
      CMS_TAGS.settings,
    ])
  } catch {
    return null
  }
})
