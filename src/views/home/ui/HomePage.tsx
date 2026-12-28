import { getFaq } from '@/entities/faq/api/getFaq'
import { getReviews, getReviewStats } from '@/entities/review/api/getReviews'
import { getServices } from '@/entities/service/api/getServices'
import { mapServiceCard } from '@/entities/service/lib/mapService'
import { defaultHome, getHomeContent, getSiteSettings } from '@/entities/settings/api/getSettings'
import {
  mapHomeHowSteps,
  mapHomeLeadBenefits,
  mapHomeMedia,
  mapHomeTrustItems,
  pickHomeText,
} from '@/entities/settings/lib/mapHomeContent'
import {
  buildFaqSchema,
  buildLocalBusinessSchema,
  buildOrganizationSchema,
  buildReviewsSchema,
  buildWebSiteSchema,
} from '@/shared/lib/seo-schema'
import { JsonLd } from '@/shared/ui/JsonLd'
import { FaqList } from '@/widgets/faq-list'
import { Hero } from '@/widgets/hero'
import { HowItWorks } from '@/widgets/how-it-works'
import { LeadSection } from '@/widgets/lead-section'
import { ReviewsList } from '@/widgets/reviews-list'
import { ServicesGrid } from '@/widgets/services-grid'
import { TrustStrip } from '@/widgets/trust-strip'

export async function HomePage() {
  const [home, services, reviews, faq, settings, reviewStats] = await Promise.all([
    getHomeContent(),
    getServices(),
    getReviews(6),
    getFaq(),
    getSiteSettings(),
    getReviewStats(),
  ])

  const heroImage = mapHomeMedia(home.hero?.image)
  const heroImageMobile =
    home.hero && 'imageMobile' in home.hero ? mapHomeMedia(home.hero.imageMobile) : null

  const reviewItems = reviews.map((item) => ({
    id: item.id,
    authorName: item.authorName,
    text: item.text,
    rating: item.rating,
    location: item.location,
  }))

  const faqItems = faq.map((item) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
  }))

  const avgRating = reviewStats.average
  const reviewCount = reviewStats.count || null

  return (
    <>
      <JsonLd data={buildOrganizationSchema(settings.minOrderPrice)} />
      <JsonLd data={buildWebSiteSchema(settings.minOrderPrice)} />
      <JsonLd
        data={buildLocalBusinessSchema({
          phone: settings.phoneHref || settings.phone,
          email: settings.email,
          address: settings.address,
          areaServed: settings.serviceArea,
          minOrderPrice: settings.minOrderPrice,
          ratingValue: avgRating,
          reviewCount,
        })}
      />
      {faqItems.length > 0 ? <JsonLd data={buildFaqSchema(faqItems)} /> : null}
      {reviewItems.length > 0 ? <JsonLd data={buildReviewsSchema(reviewItems)} /> : null}

      <Hero
        brand={home.hero?.brand}
        title={pickHomeText(home.hero?.title, defaultHome.hero.title)}
        lead={pickHomeText(home.hero?.lead, defaultHome.hero.lead)}
        primaryCta={pickHomeText(home.hero?.primaryCta, defaultHome.hero.primaryCta)}
        secondaryCta={pickHomeText(home.hero?.secondaryCta, defaultHome.hero.secondaryCta)}
        trustItems={mapHomeTrustItems(home.hero?.trustItems)}
        image={heroImage}
        imageMobile={heroImageMobile}
        phone={settings.phone}
        phoneHref={settings.phoneHref}
        minOrderPrice={settings.minOrderPrice}
        rating={avgRating}
        reviewCount={reviewCount}
        nailPromo={
          'nailPromo' in settings
            ? (settings.nailPromo as {
                enabled?: boolean | null
                discountPercent?: number | null
                hitsRequired?: number | null
              } | null)
            : { enabled: true, discountPercent: 10, hitsRequired: 5 }
        }
      />
      <TrustStrip
        rating={avgRating}
        reviewCount={reviewCount}
        workHours={settings.workHours}
        serviceArea={settings.serviceArea}
        minOrderPrice={settings.minOrderPrice}
      />
      <ServicesGrid
        services={services.slice(0, 6).map(mapServiceCard)}
        title={pickHomeText(home.services?.title, defaultHome.services.title)}
        lead={pickHomeText(home.services?.lead, defaultHome.services.lead)}
        showAllLink={services.length > 6}
      />
      <HowItWorks
        title={pickHomeText(home.how?.title, defaultHome.how.title)}
        lead={pickHomeText(home.how?.lead, defaultHome.how.lead)}
        steps={mapHomeHowSteps(home.how?.steps)}
      />
      <ReviewsList
        reviews={reviewItems}
        title={pickHomeText(home.reviews?.title, defaultHome.reviews.title)}
        lead={pickHomeText(home.reviews?.lead, defaultHome.reviews.lead)}
        sourcePage="home"
      />
      <FaqList
        items={faqItems}
        title={pickHomeText(home.faq?.title, defaultHome.faq.title)}
        lead={pickHomeText(home.faq?.lead, defaultHome.faq.lead)}
      />
      <LeadSection
        sourcePage="home"
        title={pickHomeText(home.lead?.title, defaultHome.lead.title)}
        lead={pickHomeText(home.lead?.lead, defaultHome.lead.lead)}
        asideTitle={pickHomeText(home.lead?.asideTitle, defaultHome.lead.asideTitle)}
        benefits={mapHomeLeadBenefits(home.lead?.benefits)}
      />
    </>
  )
}
