'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Pagination, Autoplay, A11y } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'

import 'swiper/css'
import 'swiper/css/pagination'

import type { ReviewItem } from './ReviewsList'
import styles from './ReviewsList.module.css'

type ReviewsSliderProps = {
  reviews: ReviewItem[]
}

function authorInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  }
  return (parts[0]?.slice(0, 1) ?? '?').toUpperCase()
}

export function ReviewsSlider({ reviews }: ReviewsSliderProps) {
  const swiperRef = useRef<SwiperInstance | null>(null)
  const paginationRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const syncNav = useCallback((swiper: SwiperInstance) => {
    setCanPrev(!swiper.isBeginning || Boolean(swiper.params.loop))
    setCanNext(!swiper.isEnd || Boolean(swiper.params.loop))
  }, [])

  useEffect(() => {
    const swiper = swiperRef.current
    const el = paginationRef.current
    if (!swiper || !el) return

    const pagination = swiper.params.pagination
    if (pagination && typeof pagination !== 'boolean') {
      pagination.el = el
      pagination.clickable = true
      swiper.pagination.destroy()
      swiper.pagination.init()
      swiper.pagination.render()
      swiper.pagination.update()
    }
  }, [reviews.length])

  return (
    <div className={styles.slider}>
      <Swiper
        modules={[Pagination, Autoplay, A11y]}
        slidesPerView={1}
        spaceBetween={14}
        speed={580}
        grabCursor
        autoplay={{ delay: 5200, disableOnInteraction: true, pauseOnMouseEnter: true }}
        loop={reviews.length >= 4}
        watchOverflow={reviews.length < 4}
        breakpoints={{
          700: {
            slidesPerView: 2,
            spaceBetween: 16,
          },
          1080: {
            slidesPerView: 3,
            spaceBetween: 18,
          },
        }}
        pagination={{ clickable: true }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper
          syncNav(swiper)

          const el = paginationRef.current
          if (el) {
            const pagination = swiper.params.pagination
            if (pagination && typeof pagination !== 'boolean') {
              pagination.el = el
              pagination.clickable = true
              swiper.pagination.destroy()
              swiper.pagination.init()
              swiper.pagination.render()
              swiper.pagination.update()
            }
          }
        }}
        onSlideChange={syncNav}
        onResize={syncNav}
        onBreakpoint={syncNav}
        className={styles.swiper}
      >
        {reviews.map((review) => (
          <SwiperSlide key={review.id} className={styles.slide}>
            <article className={styles.card}>
              <p className={styles.rating} aria-label={`Оценка ${review.rating} из 5`}>
                {'★'.repeat(review.rating)}
                <span className={styles.ratingMuted}>
                  {'★'.repeat(Math.max(0, 5 - review.rating))}
                </span>
              </p>
              <p className={styles.text}>{review.text}</p>
              <footer className={styles.footer}>
                <span className={styles.avatar} aria-hidden="true">
                  {authorInitials(review.authorName)}
                </span>
                <div className={styles.meta}>
                  <strong className={styles.author}>{review.authorName}</strong>
                  {review.location ? (
                    <span className={styles.location}>{review.location}</span>
                  ) : null}
                </div>
              </footer>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Предыдущий отзыв"
          disabled={!canPrev}
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M10.2 3.2 5.4 8l4.8 4.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div ref={paginationRef} className={styles.pagination} />
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Следующий отзыв"
          disabled={!canNext}
          onClick={() => swiperRef.current?.slideNext()}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M5.8 3.2 10.6 8 5.8 12.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
