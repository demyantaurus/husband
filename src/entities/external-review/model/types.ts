export type ReviewBoard = 'kufar' | 'onliner' | 'other'

export type ParsedExternalReview = {
  externalId: string
  authorName: string
  text: string
  rating: number | null
  reviewedAt: string | null
  reviewUrl: string | null
  listingTitle: string | null
}

export const BOARD_LABELS: Record<ReviewBoard, string> = {
  kufar: 'Куфар',
  onliner: 'Онлайнер',
  other: 'Другая площадка',
}
