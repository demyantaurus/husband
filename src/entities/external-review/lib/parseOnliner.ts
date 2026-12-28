import type { ParsedExternalReview } from '../model/types'
import { fetchPublicJson } from './safeFetch'

type OnlinerReview = {
  id?: number
  review?: string | null
  average_rating?: number | null
  created_at?: string | null
  html_url?: string | null
  author?: { name?: string | null } | null
  task?: { title?: string | null; html_url?: string | null } | null
}

type OnlinerReviewsResponse = {
  reviews?: OnlinerReview[]
  total?: number
  page?: { current?: number; last?: number }
}

function onlinerProfileId(pageUrl: string): string {
  const url = new URL(pageUrl)
  const match = url.pathname.match(/\/profiles\/(\d+)/)
  if (!match?.[1]) {
    throw new Error('Для Онлайнера нужна ссылка вида https://s.onliner.by/profiles/12345')
  }
  return match[1]
}

export async function parseOnlinerReviews(pageUrl: string): Promise<ParsedExternalReview[]> {
  const profileId = onlinerProfileId(pageUrl)
  const reviews: ParsedExternalReview[] = []

  for (let page = 1; page <= 20; page += 1) {
    const apiUrl = `https://s.api.onliner.by/profiles/${profileId}/reviews?role=executor&page=${page}`
    const data = await fetchPublicJson<OnlinerReviewsResponse>(apiUrl)
    const batch = data.reviews || []

    for (const item of batch) {
      if (!item.id) continue
      const text = item.review?.trim() || 'Оценка без текста'
      reviews.push({
        externalId: `onliner:${item.id}`,
        authorName: item.author?.name?.trim() || 'Заказчик',
        text,
        rating:
          item.average_rating != null && Number.isFinite(Number(item.average_rating))
            ? Number(item.average_rating)
            : null,
        reviewedAt: item.created_at || null,
        reviewUrl: item.html_url || `https://s.onliner.by/profiles/${profileId}#executor-reviews`,
        listingTitle: item.task?.title?.trim() || null,
      })
    }

    const last = data.page?.last || page
    if (page >= last || batch.length === 0) break
  }

  return reviews
}
