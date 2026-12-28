import type { Payload } from 'payload'

import { reviewFingerprint } from '../lib/fingerprint'
import { parseSourceReviews } from '../lib/parseSource'
import type { ReviewBoard } from '../model/types'
import { BOARD_LABELS } from '../model/types'
import {
  formatExternalReviewTelegramMessage,
  isTelegramConfigured,
  sendTelegramMessage,
} from '@/shared/lib/telegram'

export type SyncExternalReviewsResult = {
  skipped: boolean
  reason?: string
  sourcesChecked: number
  found: number
  created: number
  notified: number
  errors: Array<{ sourceId: string | number; title: string; error: string }>
}

type SourceDoc = {
  id: number
  title: string
  url: string
  board?: ReviewBoard | null
  enabled?: boolean | null
  baselineCompleted?: boolean | null
}

type ReviewDoc = {
  id: number
  authorName: string
  text: string
  rating?: number | null
  board: ReviewBoard
  reviewUrl?: string | null
  listingTitle?: string | null
  source?: number | SourceDoc | null
}

function sourceTitle(source: ReviewDoc['source'], fallback: string): string {
  if (source && typeof source === 'object' && source.title) return source.title
  return fallback
}

async function notifyPendingReviews(
  payload: Payload,
  notifyTelegram: boolean,
): Promise<number> {
  if (!notifyTelegram || !isTelegramConfigured()) return 0

  const pending = await payload.find({
    collection: 'external-reviews',
    where: {
      or: [{ notifiedAt: { exists: false } }, { notifiedAt: { equals: null } }],
    },
    limit: 20,
    depth: 1,
    overrideAccess: true,
    sort: 'firstSeenAt',
  })

  let notified = 0
  for (const review of pending.docs as ReviewDoc[]) {
    const telegram = await sendTelegramMessage(
      formatExternalReviewTelegramMessage({
        id: review.id,
        boardLabel: BOARD_LABELS[review.board] || review.board,
        sourceTitle: sourceTitle(review.source, 'Страница с отзывами'),
        authorName: review.authorName,
        rating: review.rating ?? null,
        text: review.text,
        listingTitle: review.listingTitle,
        reviewUrl: review.reviewUrl,
      }),
    )

    if (!telegram.ok) {
      payload.logger.error({
        err: telegram.error,
        msg: `Failed to notify external review ${review.id}`,
      })
      continue
    }

    await payload.update({
      collection: 'external-reviews',
      id: review.id,
      data: { notifiedAt: new Date().toISOString() },
      overrideAccess: true,
    })
    notified += 1
  }

  return notified
}

export async function syncExternalReviews(
  payload: Payload,
  options: { trigger: 'cron' | 'manual' } = { trigger: 'manual' },
): Promise<SyncExternalReviewsResult> {
  const monitor = await payload.findGlobal({
    slug: 'review-monitor',
    overrideAccess: true,
  })

  if (options.trigger === 'cron' && monitor.enabled === false) {
    const result: SyncExternalReviewsResult = {
      skipped: true,
      reason: 'Мониторинг выключен в админке',
      sourcesChecked: 0,
      found: 0,
      created: 0,
      notified: 0,
      errors: [],
    }
    await payload.updateGlobal({
      slug: 'review-monitor',
      data: {
        lastRunAt: new Date().toISOString(),
        lastRunStatus: result.reason,
      },
      overrideAccess: true,
    })
    return result
  }

  const sources = await payload.find({
    collection: 'review-sources',
    where: { enabled: { equals: true } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })

  const result: SyncExternalReviewsResult = {
    skipped: false,
    sourcesChecked: sources.docs.length,
    found: 0,
    created: 0,
    notified: 0,
    errors: [],
  }

  for (const source of sources.docs as SourceDoc[]) {
    try {
      const parsed = await parseSourceReviews(source.url, source.board)
      result.found += parsed.length
      const baseline = !source.baselineCompleted
      const now = new Date().toISOString()

      for (const review of parsed) {
        const fingerprint = reviewFingerprint(source.board || 'other', source.id, review)
        const existing = await payload.find({
          collection: 'external-reviews',
          where: { fingerprint: { equals: fingerprint } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        if (existing.docs.length) continue

        await payload.create({
          collection: 'external-reviews',
          data: {
            authorName: review.authorName,
            text: review.text,
            rating: review.rating,
            board: source.board || 'other',
            source: source.id,
            reviewedAt: review.reviewedAt,
            reviewUrl: review.reviewUrl,
            listingTitle: review.listingTitle,
            fingerprint,
            firstSeenAt: now,
            notifiedAt: baseline ? now : undefined,
          },
          overrideAccess: true,
        })
        result.created += 1
      }

      await payload.update({
        collection: 'review-sources',
        id: source.id,
        data: {
          baselineCompleted: true,
          lastSyncedAt: now,
          lastFoundCount: parsed.length,
          lastError: null,
        },
        overrideAccess: true,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Неизвестная ошибка проверки'
      result.errors.push({ sourceId: source.id, title: source.title, error: message })
      await payload.update({
        collection: 'review-sources',
        id: source.id,
        data: {
          lastSyncedAt: new Date().toISOString(),
          lastError: message,
        },
        overrideAccess: true,
      })
    }
  }

  const shouldNotify = monitor.enabled !== false && monitor.notifyTelegram !== false
  result.notified = await notifyPendingReviews(payload, shouldNotify)

  const statusParts = [
    `Страниц: ${result.sourcesChecked}`,
    `найдено: ${result.found}`,
    `новых: ${result.created}`,
    `уведомлений: ${result.notified}`,
  ]
  if (result.errors.length) statusParts.push(`ошибок: ${result.errors.length}`)

  await payload.updateGlobal({
    slug: 'review-monitor',
    data: {
      lastRunAt: new Date().toISOString(),
      lastRunStatus: statusParts.join(', '),
    },
    overrideAccess: true,
  })

  return result
}
