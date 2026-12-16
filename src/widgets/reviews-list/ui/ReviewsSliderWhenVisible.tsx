'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

import type { ReviewItem } from './ReviewsList'
import styles from './ReviewsList.module.css'

const ReviewsSlider = dynamic(
  () => import('./ReviewsSlider').then((mod) => ({ default: mod.ReviewsSlider })),
  {
    ssr: false,
    loading: () => <div className={styles.sliderSkeleton} aria-hidden="true" />,
  },
)

type ReviewsSliderWhenVisibleProps = {
  reviews: ReviewItem[]
}

export function ReviewsSliderWhenVisible({ reviews }: ReviewsSliderWhenVisibleProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    const node = hostRef.current
    if (!node || shouldLoad) return

    const startLoad = () => setShouldLoad(true)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        if (typeof requestIdleCallback === 'function') {
          requestIdleCallback(startLoad, { timeout: 2200 })
        } else {
          setTimeout(startLoad, 150)
        }
      },
      { rootMargin: '280px 0px', threshold: 0 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [shouldLoad])

  return (
    <div ref={hostRef}>
      {shouldLoad ? (
        <ReviewsSlider reviews={reviews} />
      ) : (
        <div className={styles.sliderSkeleton} aria-hidden="true" />
      )}
    </div>
  )
}