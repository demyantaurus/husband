import { getPayloadClient } from '@/shared/api/payload'

import { computeReviewStats, type ReviewStats } from '../lib/reviewStats'

export async function getReviews(limit = 12) {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'reviews',
      where: { published: { equals: true } },
      sort: '-reviewedAt',
      depth: 1,
      limit,
    })
    return result.docs
  } catch {
    return []
  }
}

/** Aggregate rating from all published reviews (not limited to a page of cards). */
export async function getReviewStats(): Promise<ReviewStats> {
  try {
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
  } catch {
    return { average: null, count: 0 }
  }
}
