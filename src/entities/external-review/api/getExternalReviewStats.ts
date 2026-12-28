import type { Payload } from 'payload'

import { BOARD_LABELS, type ReviewBoard } from '../model/types'

export type ExternalReviewStats = {
  enabled: boolean
  notifyTelegram: boolean
  lastRunAt: string | null
  lastRunStatus: string | null
  total: number
  sources: number
  byBoard: Array<{
    board: ReviewBoard
    label: string
    count: number
    averageRating: number | null
    sources: number
  }>
  recent: Array<{
    id: number
    authorName: string
    text: string
    rating: number | null
    board: ReviewBoard
    boardLabel: string
    sourceTitle: string
    reviewUrl: string | null
    reviewedAt: string | null
    firstSeenAt: string | null
  }>
}

type ReviewRow = {
  id: number
  authorName: string
  text: string
  rating?: number | null
  board: ReviewBoard
  reviewUrl?: string | null
  reviewedAt?: string | null
  firstSeenAt?: string | null
  source?: number | { id: number; title?: string | null } | null
}

export async function getExternalReviewStats(payload: Payload): Promise<ExternalReviewStats> {
  const [monitor, sources, reviews] = await Promise.all([
    payload.findGlobal({ slug: 'review-monitor', overrideAccess: true }),
    payload.find({
      collection: 'review-sources',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'external-reviews',
      limit: 500,
      depth: 1,
      sort: '-firstSeenAt',
      overrideAccess: true,
    }),
  ])

  const boards: ReviewBoard[] = ['kufar', 'onliner', 'other']
  const byBoard = boards.map((board) => {
    const rows = (reviews.docs as ReviewRow[]).filter((review) => review.board === board)
    const rated = rows.filter((review) => review.rating != null)
    const averageRating = rated.length
      ? Math.round((rated.reduce((sum, review) => sum + Number(review.rating), 0) / rated.length) * 10) /
        10
      : null
    return {
      board,
      label: BOARD_LABELS[board],
      count: rows.length,
      averageRating,
      sources: sources.docs.filter((source) => source.board === board).length,
    }
  })

  return {
    enabled: monitor.enabled !== false,
    notifyTelegram: monitor.notifyTelegram !== false,
    lastRunAt: monitor.lastRunAt || null,
    lastRunStatus: monitor.lastRunStatus || null,
    total: reviews.totalDocs,
    sources: sources.totalDocs,
    byBoard,
    recent: (reviews.docs as ReviewRow[]).slice(0, 30).map((review) => ({
      id: review.id,
      authorName: review.authorName,
      text: review.text,
      rating: review.rating ?? null,
      board: review.board,
      boardLabel: BOARD_LABELS[review.board] || review.board,
      sourceTitle:
        review.source && typeof review.source === 'object'
          ? review.source.title || 'Страница'
          : 'Страница',
      reviewUrl: review.reviewUrl || null,
      reviewedAt: review.reviewedAt || null,
      firstSeenAt: review.firstSeenAt || null,
    })),
  }
}
