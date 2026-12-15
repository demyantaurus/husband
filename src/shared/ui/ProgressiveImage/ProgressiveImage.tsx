'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './ProgressiveImage.module.css'

type ProgressiveImageProps = ImageProps & {
  /** Tiny/low-res URL shown blurred until the main image loads. */
  blurSrc?: string | null
  wrapClassName?: string
}

export function ProgressiveImage({
  blurSrc,
  wrapClassName,
  className,
  onLoad,
  alt,
  ...rest
}: ProgressiveImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <span className={cn(styles.wrap, wrapClassName, rest.fill && styles.fill)}>
      <span
        className={cn(styles.skeleton, loaded && styles.skeletonGone)}
        aria-hidden="true"
      />
      {blurSrc ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny LQIP preview only
        <img
          src={blurSrc}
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
          setLoaded(true)
          onLoad?.(event)
        }}
      />
    </span>
  )
}
