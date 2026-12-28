import { createHash } from 'node:crypto'

import type { ParsedExternalReview, ReviewBoard } from '../model/types'

export function reviewFingerprint(
  board: ReviewBoard,
  sourceId: string | number,
  review: ParsedExternalReview,
): string {
  if (review.externalId) return `${board}:${review.externalId}`
  return createHash('sha256')
    .update(
      [
        board,
        String(sourceId),
        review.authorName,
        review.text.slice(0, 500),
        review.reviewedAt || '',
        review.rating ?? '',
      ].join('|'),
    )
    .digest('hex')
}
