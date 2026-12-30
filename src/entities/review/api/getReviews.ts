import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
import { getPayloadClient } from '@/shared/api/payload'

import { computeReviewStats, type ReviewStats } from '../lib/reviewStats'

async function loadReviews(limit: number) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    where: { published: { equals: true } },
    sort: '-reviewedAt',
    depth: 1,
    limit,
  })
  return result.docs
}

export const getReviews = cache(async (limit = 12) => {
  try {
    return await cmsCache(() => loadReviews(limit), ['reviews', String(limit)], [CMS_TAGS.reviews])
  } catch {
    return []
  }
})

async function loadReviewStats(): Promise<ReviewStats> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    where: { published: { equals: true } },
    depth: 0,
    limit: 500,
    pagination: true,
  })

  return computeReviewStats(
    result.docs.map((doc) => ({ rating: doc.rating })),
    result.totalDocs,
  )
}

/** Aggregate rating from all published reviews (not limited to a page of cards). */
export const getReviewStats = cache(async (): Promise<ReviewStats> => {
  try {
    return await cmsCache(loadReviewStats, ['review-stats'], [CMS_TAGS.reviews])
  } catch {
    return { average: null, count: 0 }
  }
})
