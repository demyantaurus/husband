import type { ReviewBoard } from '../model/types'

export function detectReviewBoard(rawUrl: string): ReviewBoard {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    if (host === 'kufar.by' || host.endsWith('.kufar.by')) return 'kufar'
    if (host === 'onliner.by' || host.endsWith('.onliner.by')) return 'onliner'
    return 'other'
  } catch {
    return 'other'
  }
}
