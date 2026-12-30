import { Suspense } from 'react'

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
  localBusinessInputFromSettings,
} from '@/shared/lib/seo-schema'
import { JsonLd } from '@/shared/ui/JsonLd'
import {
  FaqSkeleton,
  HomeHeroSkeleton,
  HowItWorksSkeleton,
  LeadSectionSkeleton,
  ReviewsSkeleton,
  ServicesGridSkeleton,
  TrustStripSkeleton,
} from '@/shared/ui/PageSkeleton'
import { FaqList } from '@/widgets/faq-list'
import { Hero } from '@/widgets/hero'
import { HowItWorks } from '@/widgets/how-it-works'
import { LeadSection } from '@/widgets/lead-section'
import { ReviewsList } from '@/widgets/reviews-list'
import { ServicesGrid } from '@/widgets/services-grid'
import { TrustStrip } from '@/widgets/trust-strip'

async function HomeHeroBlock() {
  const [home, settings, reviewStats] = await Promise.all([
    getHomeContent(),
    getSiteSettings(),
    getReviewStats(),
  ])

  const heroImage = mapHomeMedia(home.hero?.image)
  const heroImageMobile =
    home.hero && 'imageMobile' in home.hero ? mapHomeMedia(home.hero.imageMobile) : null
  const avgRating = reviewStats.average
  const reviewCount = reviewStats.count || null

  return (
    <>
      <JsonLd data={buildOrganizationSchema(settings.minOrderPrice)} />
      <JsonLd data={buildWebSiteSchema(settings.minOrderPrice)} />
      <JsonLd
        data={buildLocalBusinessSchema(
          localBusinessInputFromSettings(settings, {
            average: avgRating,
            count: reviewStats.count,
          }),
        )}
      />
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
    </>
  )
}

async function HomeTrustBlock() {
  const [settings, reviewStats] = await Promise.all([getSiteSettings(), getReviewStats()])

  return (
    <TrustStrip
      rating={reviewStats.average}
      reviewCount={reviewStats.count || null}
      workHours={settings.workHours}
      serviceArea={settings.serviceArea}
      minOrderPrice={settings.minOrderPrice}
    />
  )
}

async function HomeServicesBlock() {
  const [home, services] = await Promise.all([getHomeContent(), getServices(7)])

  return (
    <ServicesGrid
      services={services.slice(0, 6).map(mapServiceCard)}
      title={pickHomeText(home.services?.title, defaultHome.services.title)}
      lead={pickHomeText(home.services?.lead, defaultHome.services.lead)}
      showAllLink={services.length > 6}
    />
  )
}

async function HomeHowBlock() {
  const home = await getHomeContent()

  return (
    <HowItWorks
      title={pickHomeText(home.how?.title, defaultHome.how.title)}
      lead={pickHomeText(home.how?.lead, defaultHome.how.lead)}
      steps={mapHomeHowSteps(home.how?.steps)}
    />
  )
}

async function HomeReviewsBlock() {
  const [home, reviews] = await Promise.all([getHomeContent(), getReviews(6)])
  const reviewItems = reviews.map((item) => ({
    id: item.id,
    authorName: item.authorName,
    text: item.text,
    rating: item.rating,
    location: item.location,
  }))

  return (
    <>
      {reviewItems.length > 0 ? <JsonLd data={buildReviewsSchema(reviewItems)} /> : null}
      <ReviewsList
        reviews={reviewItems}
        title={pickHomeText(home.reviews?.title, defaultHome.reviews.title)}
        lead={pickHomeText(home.reviews?.lead, defaultHome.reviews.lead)}
        sourcePage="home"
      />
    </>
  )
}

async function HomeFaqBlock() {
  const [home, faq] = await Promise.all([getHomeContent(), getFaq()])
  const faqItems = faq.map((item) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
  }))

  return (
    <>
      {faqItems.length > 0 ? <JsonLd data={buildFaqSchema(faqItems)} /> : null}
      <FaqList
        items={faqItems}
        title={pickHomeText(home.faq?.title, defaultHome.faq.title)}
        lead={pickHomeText(home.faq?.lead, defaultHome.faq.lead)}
      />
    </>
  )
}

async function HomeLeadBlock() {
  const home = await getHomeContent()

  return (
    <LeadSection
      sourcePage="home"
      title={pickHomeText(home.lead?.title, defaultHome.lead.title)}
      lead={pickHomeText(home.lead?.lead, defaultHome.lead.lead)}
      asideTitle={pickHomeText(home.lead?.asideTitle, defaultHome.lead.asideTitle)}
      benefits={mapHomeLeadBenefits(home.lead?.benefits)}
    />
  )
}

export function HomePage() {
  return (
    <>
      <Suspense fallback={<HomeHeroSkeleton />}>
        <HomeHeroBlock />
      </Suspense>
      <Suspense fallback={<TrustStripSkeleton />}>
        <HomeTrustBlock />
      </Suspense>
      <Suspense fallback={<ServicesGridSkeleton count={6} />}>
        <HomeServicesBlock />
      </Suspense>
      <Suspense fallback={<HowItWorksSkeleton />}>
        <HomeHowBlock />
      </Suspense>
      <Suspense fallback={<ReviewsSkeleton />}>
        <HomeReviewsBlock />
      </Suspense>
      <Suspense fallback={<FaqSkeleton />}>
        <HomeFaqBlock />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <HomeLeadBlock />
      </Suspense>
    </>
  )
}
