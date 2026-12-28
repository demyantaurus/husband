import type { ParsedExternalReview, ReviewBoard } from '../model/types'
import { detectReviewBoard } from './detectBoard'
import { parseGenericReviews } from './parseGeneric'
import { parseKufarReviews } from './parseKufar'
import { parseOnlinerReviews } from './parseOnliner'

export async function parseSourceReviews(
  pageUrl: string,
  board?: ReviewBoard | null,
): Promise<ParsedExternalReview[]> {
  const resolved = board || detectReviewBoard(pageUrl)
  if (resolved === 'kufar') return parseKufarReviews(pageUrl)
  if (resolved === 'onliner') return parseOnlinerReviews(pageUrl)
  return parseGenericReviews(pageUrl)
}
