import dynamic from 'next/dynamic'

import { Section } from '@/shared/ui/Section'

import { ReviewCta } from './ReviewCta'
import styles from './ReviewsList.module.css'

const ReviewsSlider = dynamic(
  () => import('./ReviewsSlider').then((mod) => ({ default: mod.ReviewsSlider })),
  {
    loading: () => <div className={styles.sliderSkeleton} aria-hidden="true" />,
  },
)

export type ReviewItem = {
  id: string | number
  authorName: string
  text: string
  rating: number
  location?: string | null
}

type ReviewsListProps = {
  reviews: ReviewItem[]
  title?: string
  lead?: string
  id?: string
  sourcePage?: string
  showReviewForm?: boolean
}

export function ReviewsList({
  reviews,
  title = 'Отзывы',
  lead = 'Что говорят клиенты, когда мастер уже уехал.',
  id = 'reviews',
  sourcePage = '/reviews',
  showReviewForm = true,
}: ReviewsListProps) {
  return (
    <Section id={id} title={title} lead={lead}>
      {reviews.length === 0 ? (
        <p className={styles.empty}>Отзывы не найдены.</p>
      ) : (
        <ReviewsSlider reviews={reviews} />
      )}
      {showReviewForm ? <ReviewCta sourcePage={sourcePage} /> : null}
    </Section>
  )
}
