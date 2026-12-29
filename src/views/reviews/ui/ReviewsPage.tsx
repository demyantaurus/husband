import { getReviews, getReviewStats } from '@/entities/review/api/getReviews'
import { getSiteSettings } from '@/entities/settings/api/getSettings'
import {
  buildLocalBusinessSchema,
  buildReviewsSchema,
} from '@/shared/lib/seo-schema'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { LeadSection } from '@/widgets/lead-section'
import { ReviewsList } from '@/widgets/reviews-list'

import styles from './ReviewsPage.module.css'

export async function ReviewsPage() {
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
        data={buildLocalBusinessSchema({
          phone: settings.phoneHref || settings.phone,
          email: settings.email,
          address: settings.address,
          areaServed: settings.serviceArea,
          minOrderPrice: settings.minOrderPrice,
          ratingValue: reviewStats.average,
          reviewCount: reviewStats.count || null,
        })}
      />
      {reviewItems.length > 0 ? <JsonLd data={buildReviewsSchema(reviewItems)} /> : null}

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
      <ReviewsList
        reviews={reviewItems}
        title="Все отзывы"
        id="all-reviews"
        sourcePage="/reviews"
      />
      <LeadSection sourcePage="/reviews" />
    </>
  )
}
