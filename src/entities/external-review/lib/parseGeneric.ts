import type { ParsedExternalReview } from '../model/types'
import { fetchPublicText } from './safeFetch'

function asArray<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function readName(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (value && typeof value === 'object' && 'name' in value) {
    const name = (value as { name?: unknown }).name
    if (typeof name === 'string' && name.trim()) return name.trim()
  }
  return null
}

function readRating(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value)
  if (value && typeof value === 'object' && 'ratingValue' in value) {
    return readRating((value as { ratingValue?: unknown }).ratingValue)
  }
  return null
}

function collectJsonLd(node: unknown, out: ParsedExternalReview[], pageUrl: string): void {
  if (!node) return
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLd(item, out, pageUrl)
    return
  }
  if (typeof node !== 'object') return

  const record = node as Record<string, unknown>
  const types = asArray(record['@type']).map((entry) => String(entry).toLowerCase())
  if (types.includes('review')) {
    const text = String(record.reviewBody || record.description || '').trim()
    const authorName = readName(record.author) || 'Автор'
    if (text) {
      out.push({
        externalId: '',
        authorName,
        text,
        rating: readRating(record.reviewRating ?? record.rating),
        reviewedAt: typeof record.datePublished === 'string' ? record.datePublished : null,
        reviewUrl: typeof record.url === 'string' ? record.url : pageUrl,
        listingTitle: readName(record.itemReviewed),
      })
    }
  }

  for (const value of Object.values(record)) collectJsonLd(value, out, pageUrl)
}

export async function parseGenericReviews(pageUrl: string): Promise<ParsedExternalReview[]> {
  const page = await fetchPublicText(pageUrl)
  const reviews: ParsedExternalReview[] = []
  const scripts = page.body.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )

  for (const match of scripts) {
    try {
      collectJsonLd(JSON.parse(match[1] || ''), reviews, page.url)
    } catch {
      /* ignore broken JSON-LD */
    }
  }

  const unique = new Map<string, ParsedExternalReview>()
  for (const review of reviews) {
    unique.set(`${review.authorName}|${review.text}|${review.reviewedAt || ''}`, review)
  }
  return [...unique.values()]
}
