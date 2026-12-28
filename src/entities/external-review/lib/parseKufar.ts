import type { ParsedExternalReview } from '../model/types'
import { fetchPublicJson, fetchPublicText } from './safeFetch'

type KufarFeedback = {
  id?: string
  score?: string | number | null
  text_review?: string | null
  created_at?: string | null
  checkboxes?: string[] | null
  extra?: {
    sender_name?: string | null
    ad_subject?: string | null
  } | null
}

type KufarFeedbackResponse = {
  feedbacks?: KufarFeedback[]
  count?: number
}

function extractNextData(html: string): unknown {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (!match?.[1]) return null
  try {
    return JSON.parse(match[1])
  } catch {
    return null
  }
}

function readPath(root: unknown, path: string[]): unknown {
  let current = root
  for (const key of path) {
    if (!current || typeof current !== 'object') return null
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

function kufarAccountIdFromPage(html: string): string | null {
  const data = extractNextData(html)
  const sellerId = readPath(data, ['props', 'initialState', 'sellerBlock', 'data', 'accountId'])
  if (typeof sellerId === 'string' && sellerId) return sellerId
  const adAccount = readPath(data, ['props', 'initialState', 'adView', 'data', 'accountId'])
  if (typeof adAccount === 'string' && adAccount) return adAccount
  return null
}

function kufarAccountIdFromUrl(url: URL): string | null {
  const userMatch = url.pathname.match(/\/user\/([^/]+)/)
  return userMatch?.[1] || null
}

function kufarItemIdFromUrl(url: URL): string | null {
  const itemMatch = url.pathname.match(/\/item\/(\d+)/)
  return itemMatch?.[1] || null
}

function normalizeKufarScore(score: string | number | null | undefined): number | null {
  if (score == null || score === '') return null
  const value = Number(score)
  if (!Number.isFinite(value)) return null
  if (value <= 1) return Math.round(value * 50) / 10
  return Math.max(0, Math.min(5, value))
}

function reviewText(item: KufarFeedback): string {
  const text = item.text_review?.trim()
  if (text) return text
  const tags = (item.checkboxes || []).map((entry) => entry.trim()).filter(Boolean)
  if (tags.length) return tags.join(', ')
  return 'Оценка без текста'
}

async function resolveKufarAccountId(pageUrl: string): Promise<{ accountId: string; pageUrl: string }> {
  const url = new URL(pageUrl)
  const fromUser = kufarAccountIdFromUrl(url)
  if (fromUser) return { accountId: fromUser, pageUrl }

  const itemId = kufarItemIdFromUrl(url)
  if (!itemId) {
    throw new Error('Для Куфара нужна ссылка на объявление /item/… или профиль /user/…')
  }

  const page = await fetchPublicText(pageUrl)
  const accountId = kufarAccountIdFromPage(page.body)
  if (!accountId) {
    throw new Error('Не удалось найти продавца на странице объявления Куфара')
  }
  return { accountId, pageUrl: page.url }
}

export async function parseKufarReviews(pageUrl: string): Promise<ParsedExternalReview[]> {
  const { accountId, pageUrl: resolvedPage } = await resolveKufarAccountId(pageUrl)
  const reviews: ParsedExternalReview[] = []
  const limit = 50

  for (let offset = 0; offset < 500; offset += limit) {
    const apiUrl =
      `https://feedbacks.kufar.by/feedback-query/v5/accounts/${encodeURIComponent(accountId)}/feedbacks` +
      `?limit=${limit}&offset=${offset}&sort_type=created_desc`
    const data = await fetchPublicJson<KufarFeedbackResponse>(apiUrl)
    const batch = data.feedbacks || []

    for (const item of batch) {
      if (!item.id) continue
      reviews.push({
        externalId: `kufar:${item.id}`,
        authorName: item.extra?.sender_name?.trim() || 'Покупатель',
        text: reviewText(item),
        rating: normalizeKufarScore(item.score),
        reviewedAt: item.created_at || null,
        reviewUrl: resolvedPage,
        listingTitle: item.extra?.ad_subject?.trim() || null,
      })
    }

    if (batch.length < limit) break
  }

  return reviews
}
