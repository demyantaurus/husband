import { mediaAlt, type MediaLike, pickMediaUrl } from '@/shared/lib/media'
import { cn } from '@/shared/lib/cn'
import { ProgressiveImage } from '@/shared/ui/ProgressiveImage'

import styles from './AdaptiveImage.module.css'

type AdaptiveImageProps = {
  /** CMS media; omit or null when using fallbackSrc only */
  media?: MediaLike
  /** Optional art-directed mobile crop from CMS */
  mobileMedia?: MediaLike
  alt?: string
  prefer?: 'thumbnail' | 'card' | 'tablet' | 'desktop'
  mobilePrefer?: 'thumbnail' | 'card' | 'tablet' | 'desktop'
  sizes?: string
  className?: string
  priority?: boolean
  fill?: boolean
  fallbackSrc?: string | null
  mobileFallbackSrc?: string | null
  /** Breakpoint for mobile source, default 767px */
  mobileMaxWidth?: number
}

export function AdaptiveImage({
  media = null,
  mobileMedia = null,
  alt,
  prefer = 'card',
  mobilePrefer = 'card',
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px',
  className,
  priority = false,
  fill = false,
  fallbackSrc = null,
  mobileFallbackSrc = null,
  mobileMaxWidth = 767,
}: AdaptiveImageProps) {
  // pickMediaUrl already drops Payload /api/media (ephemeral on Vercel).
  const desktopSrc = pickMediaUrl(media, prefer) || fallbackSrc
  const mobileSrc =
    pickMediaUrl(mobileMedia, mobilePrefer) ||
    mobileFallbackSrc ||
    pickMediaUrl(mobileMedia ? mobileMedia : media, 'thumbnail') ||
    desktopSrc

  if (!desktopSrc) {
    return <div className={cn(styles.placeholder, className)} aria-hidden="true" />
  }

  const resolvedAlt = alt || mediaAlt(media, '') || mediaAlt(mobileMedia, '')
  const width = media?.width || mobileMedia?.width || 1200
  const height = media?.height || mobileMedia?.height || 800
  const thumb = pickMediaUrl(media, 'thumbnail') || pickMediaUrl(mobileMedia, 'thumbnail')
  const blurSrc = thumb && thumb !== desktopSrc ? thumb : null

  const image = (
    <ProgressiveImage
      src={desktopSrc}
      alt={resolvedAlt}
      {...(fill
        ? { fill: true as const }
        : { width, height })}
      sizes={sizes}
      priority={priority}
      className={cn(styles.image, className)}
      wrapClassName={fill ? styles.fillWrap : undefined}
      blurSrc={blurSrc}
    />
  )

  // Art-directed mobile only when a distinct URL exists
  if (mobileSrc && mobileSrc !== desktopSrc) {
    return (
      <picture className={cn(styles.picture, fill && styles.pictureFill, className)}>
        <source media={`(max-width: ${mobileMaxWidth}px)`} srcSet={mobileSrc} />
        {image}
      </picture>
    )
  }

  return image
}
