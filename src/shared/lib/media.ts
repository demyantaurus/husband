import { siteConfig } from '@/shared/config/site'

export type MediaLike = {
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  sizes?: {
    thumbnail?: { url?: string | null; width?: number | null; height?: number | null }
    card?: { url?: string | null; width?: number | null; height?: number | null }
    tablet?: { url?: string | null; width?: number | null; height?: number | null }
    desktop?: { url?: string | null; width?: number | null; height?: number | null }
  } | null
} | null

/** Payload relation: populated object → MediaLike, id/null → null. */
export function asMedia(value: unknown): MediaLike {
  return value && typeof value === 'object' ? (value as Exclude<MediaLike, null>) : null
}

export function absoluteMediaUrl(url?: string | null): string | null {
  if (!url) return null
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `${siteConfig.url}${url.startsWith('/') ? url : `/${url}`}`
}

/** Relative/same-origin URL for next/image (avoids broad remotePatterns). */
export function mediaSrc(url?: string | null): string | null {
  if (!url) return null
  if (url.startsWith('/')) return url
  try {
    const parsed = new URL(url)
    const site = new URL(siteConfig.url)
    if (parsed.origin === site.origin) {
      return `${parsed.pathname}${parsed.search}`
    }
    return url
  } catch {
    return url.startsWith('http') ? url : `/${url}`
  }
}

/** Pick best size for viewport hint; falls back to original. */
export function pickMediaUrl(
  media: MediaLike,
  prefer: 'thumbnail' | 'card' | 'tablet' | 'desktop' = 'card',
): string | null {
  if (!media) return null
  const sized = media.sizes?.[prefer]?.url
  return mediaSrc(sized || media.url)
}

export function mediaAlt(media: MediaLike, fallback = ''): string {
  return media?.alt?.trim() || fallback
}
