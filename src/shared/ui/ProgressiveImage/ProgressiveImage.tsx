'use client'

import Image, { type ImageProps } from 'next/image'
import { useCallback, useState, type SyntheticEvent } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './ProgressiveImage.module.css'

type ProgressiveImageProps = ImageProps & {
  /** Tiny/low-res URL shown blurred until the main image loads. */
  blurSrc?: string | null
  wrapClassName?: string
}

function srcKey(src: ImageProps['src']): string {
  if (typeof src === 'string') return src
  if (src && typeof src === 'object' && 'src' in src) return String(src.src)
  return ''
}

function ProgressiveImageFrame({
  blurSrc,
  wrapClassName,
  className,
  onLoad,
  alt,
  ...rest
}: ProgressiveImageProps) {
  const key = srcKey(rest.src)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const loaded = loadedKey === key

  const markLoaded = useCallback(
    (event?: SyntheticEvent<HTMLImageElement>) => {
      setLoadedKey(key)
      if (event) onLoad?.(event)
    },
    [key, onLoad],
  )

  // Same URL as LQIP → skip blur overlay (avoids permanent frosted look).
  const useBlur = Boolean(blurSrc && blurSrc !== key)

  return (
    <span className={cn(styles.wrap, wrapClassName, rest.fill && styles.fill)}>
      <span
        className={cn(styles.skeleton, loaded && styles.skeletonGone)}
        aria-hidden="true"
      />
      {useBlur ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny LQIP preview only
        <img
          src={blurSrc!}
          alt=""
          aria-hidden="true"
          className={cn(styles.blur, loaded && styles.blurGone)}
          decoding="async"
        />
      ) : null}
      <Image
        {...rest}
        alt={alt}
        className={cn(styles.image, className, loaded && styles.imageReady)}
        onLoad={(event) => {
          markLoaded(event)
        }}
        onError={() => {
          // Reveal layout even if the asset 404s (fallback handled upstream).
          setLoadedKey(key)
        }}
      />
    </span>
  )
}

export function ProgressiveImage(props: ProgressiveImageProps) {
  return <ProgressiveImageFrame key={srcKey(props.src)} {...props} />
}