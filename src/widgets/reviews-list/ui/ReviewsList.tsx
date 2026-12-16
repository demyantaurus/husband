import { Section } from '@/shared/ui/Section'

import { ReviewCta } from './ReviewCta'
import { ReviewsSliderWhenVisible } from './ReviewsSliderWhenVisible'
import styles from './ReviewsList.module.css'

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
        <ReviewsSliderWhenVisible reviews={reviews} />
      )}
      {showReviewForm ? <ReviewCta sourcePage={sourcePage} /> : null}
    </Section>
  )
}
