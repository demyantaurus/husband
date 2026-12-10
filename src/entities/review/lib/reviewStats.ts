export type ReviewStats = {
  average: number | null
  count: number
}

export function formatReviewCount(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} отзыв`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} отзыва`
  return `${count} отзывов`
}

export function computeReviewStats(
  reviews: Array<{ rating?: number | null }>,
  totalCount?: number,
): ReviewStats {
  const rated = reviews.filter(
    (item): item is { rating: number } =>
      typeof item.rating === 'number' && Number.isFinite(item.rating),
  )
  const count = totalCount ?? rated.length
  if (count === 0 || rated.length === 0) {
    return { average: null, count }
  }

  const average = rated.reduce((sum, item) => sum + item.rating, 0) / rated.length
  return { average, count }
}
