import { Suspense } from 'react'

import { getReviews, getReviewStats } from '@/entities/review/api/getReviews'
import { getSiteSettings } from '@/entities/settings/api/getSettings'
import {
  buildLocalBusinessSchema,
  buildReviewsSchema,
  localBusinessInputFromSettings,
} from '@/shared/lib/seo-schema'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { LeadSectionSkeleton, ReviewsSkeleton } from '@/shared/ui/PageSkeleton'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { LeadSection } from '@/widgets/lead-section'
import { ReviewsList } from '@/widgets/reviews-list'

import styles from './ReviewsPage.module.css'

async function ReviewsContent() {
  const [reviews, settings, reviewStats] = await Promise.all([
    getReviews(24),
    getSiteSettings(),
    getReviewStats(),
  ])

  const reviewItems = reviews.map((item) => ({
    id: item.id,
    authorName: item.authorName,
    text: item.text,
    rating: item.rating,
    location: item.location,
  }))

  return (
    <>
      <JsonLd
        data={buildLocalBusinessSchema(
          localBusinessInputFromSettings(settings, {
            average: reviewStats.average,
            count: reviewStats.count,
          }),
        )}
      />
      {reviewItems.length > 0 ? <JsonLd data={buildReviewsSchema(reviewItems)} /> : null}
      <ReviewsList
        reviews={reviewItems}
        title="Все отзывы"
        id="all-reviews"
        sourcePage="/reviews"
      />
    </>
  )
}

export function ReviewsPage() {
  return (
    <>
      <div className={styles.intro}>
        <Container>
          <h1>Отзывы</h1>
          <p>Что говорят клиенты после выезда мастера.</p>
          <ShareButtons
            path="/reviews"
            title="Отзывы о мастере на час"
            text="Что говорят клиенты после выезда мастера."
            className={styles.share}
          />
        </Container>
      </div>
      <Suspense fallback={<ReviewsSkeleton />}>
        <ReviewsContent />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage="/reviews" />
      </Suspense>
    </>
  )
}
