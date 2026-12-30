import { Container } from '@/shared/ui/Container'
import { Skeleton, SkeletonStatus } from '@/shared/ui/Skeleton'

import styles from './PageSkeleton.module.css'

function ShareSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.share} aria-hidden="true">
      {compact ? null : <Skeleton className={styles.shareLabel} variant="line" />}
      <div className={styles.shareRow}>
        {Array.from({ length: compact ? 5 : 6 }, (_, index) => (
          <Skeleton key={index} className={styles.shareBtn} variant="block" />
        ))}
      </div>
    </div>
  )
}

function IntroSkeleton({ withShare = true }: { withShare?: boolean }) {
  return (
    <div className={styles.intro}>
      <Container>
        <Skeleton className={styles.h1} variant="block" />
        <Skeleton className={styles.lead} variant="line" />
        <Skeleton className={styles.leadShort} variant="line" />
        <Skeleton className={styles.note} variant="line" />
        {withShare ? <ShareSkeleton /> : null}
      </Container>
    </div>
  )
}

export function ServiceCardSkeleton() {
  return (
    <div className={styles.card}>
      <Skeleton className={styles.cardMedia} variant="media" />
      <div className={styles.cardBody}>
        <Skeleton className={styles.chip} variant="block" />
        <Skeleton className={styles.cardTitle} variant="block" />
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.cardLineShort} variant="line" />
        <div className={styles.cardFooter}>
          <Skeleton className={styles.price} variant="block" />
          <Skeleton className={styles.more} variant="block" />
        </div>
      </div>
    </div>
  )
}

export function ServicesGridSkeleton({
  count = 6,
  withHeader = true,
}: {
  count?: number
  withHeader?: boolean
}) {
  return (
    <SkeletonStatus className={styles.section}>
      <Container>
        {withHeader ? (
          <div className={styles.sectionHead}>
            <Skeleton className={styles.h2} variant="block" />
            <Skeleton className={styles.lead} variant="line" />
          </div>
        ) : null}
        <div className={styles.grid}>
          {Array.from({ length: count }, (_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function PriceRowsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <SkeletonStatus>
      <Container className={styles.priceWrap}>
        <ul className={styles.priceList}>
          {Array.from({ length: count }, (_, index) => (
            <li key={index} className={styles.priceRow}>
              <div>
                <Skeleton className={styles.priceTitle} variant="block" />
                <Skeleton className={styles.priceDesc} variant="line" />
              </div>
              <Skeleton className={styles.priceValue} variant="block" />
            </li>
          ))}
        </ul>
      </Container>
    </SkeletonStatus>
  )
}

export function LeadSectionSkeleton() {
  return (
    <SkeletonStatus className={styles.section}>
      <Container>
        <div className={styles.sectionHead}>
          <Skeleton className={styles.h2} variant="block" />
          <Skeleton className={styles.lead} variant="line" />
        </div>
        <div className={styles.leadLayout}>
          <div className={styles.leadAside}>
            <Skeleton className={styles.cardTitle} variant="block" />
            <Skeleton className={styles.cardLine} variant="line" />
            <Skeleton className={styles.cardLine} variant="line" />
            <Skeleton className={styles.cardLineShort} variant="line" />
          </div>
          <div className={styles.leadForm}>
            <Skeleton className={styles.formField} variant="block" />
            <Skeleton className={styles.formField} variant="block" />
            <Skeleton className={styles.formArea} variant="block" />
            <Skeleton className={styles.formBtn} variant="block" />
          </div>
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function ReviewsSkeleton() {
  return (
    <SkeletonStatus className={styles.section}>
      <Container>
        <div className={styles.sectionHead}>
          <Skeleton className={styles.h2} variant="block" />
          <Skeleton className={styles.lead} variant="line" />
        </div>
        <div className={styles.reviewRow}>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className={styles.reviewCard}>
              <Skeleton className={styles.stars} variant="line" />
              <Skeleton className={styles.cardLine} variant="line" />
              <Skeleton className={styles.cardLine} variant="line" />
              <Skeleton className={styles.cardLineShort} variant="line" />
              <div className={styles.reviewMeta}>
                <Skeleton className={styles.avatar} variant="circle" />
                <Skeleton className={styles.author} variant="line" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function FaqSkeleton() {
  return (
    <SkeletonStatus className={styles.faq}>
      <Container>
        <div className={styles.sectionHead}>
          <Skeleton className={styles.h2} variant="block" />
          <Skeleton className={styles.lead} variant="line" />
        </div>
        <div className={styles.faqList}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className={styles.faqItem} variant="block" />
          ))}
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function HowItWorksSkeleton() {
  return (
    <SkeletonStatus className={styles.section}>
      <Container>
        <div className={styles.sectionHead}>
          <Skeleton className={styles.h2} variant="block" />
        </div>
        <div className={styles.howGrid}>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className={styles.howStep}>
              <Skeleton className={styles.howNum} variant="block" />
              <Skeleton className={styles.cardTitle} variant="block" />
              <Skeleton className={styles.cardLine} variant="line" />
            </div>
          ))}
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function HomeHeroSkeleton() {
  return (
    <SkeletonStatus className={styles.hero} label="Загрузка…">
      <Container className={styles.heroInner}>
        <Skeleton className={styles.heroBrand} variant="block" />
        <Skeleton className={styles.heroTitle} variant="block" />
        <Skeleton className={styles.heroLead} variant="line" />
        <Skeleton className={styles.heroLeadShort} variant="line" />
        <div className={styles.heroTrust}>
          <Skeleton className={styles.heroTrustItem} variant="line" />
          <Skeleton className={styles.heroTrustItem} variant="line" />
          <Skeleton className={styles.heroTrustItem} variant="line" />
        </div>
        <div className={styles.heroActions}>
          <Skeleton className={styles.heroCta} variant="block" />
          <Skeleton className={styles.heroCall} variant="block" />
        </div>
        <div className={styles.heroShare}>
          <Skeleton className={styles.shareLabel} variant="line" />
          <div className={styles.shareRow}>
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className={styles.shareBtn} variant="block" />
            ))}
          </div>
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function TrustStripSkeleton() {
  return (
    <div className={styles.trust} aria-hidden="true">
      <Container className={styles.trustInner}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className={styles.trustItem} variant="block" />
        ))}
      </Container>
    </div>
  )
}

export function HomePageSkeleton() {
  return (
    <>
      <HomeHeroSkeleton />
      <TrustStripSkeleton />
      <ServicesGridSkeleton count={6} />
    </>
  )
}

export function CatalogPageSkeleton() {
  return (
    <>
      <IntroSkeleton withShare={false} />
      <ServicesGridSkeleton count={6} />
    </>
  )
}

export function PricesPageSkeleton() {
  return (
    <>
      <IntroSkeleton />
      <PriceRowsSkeleton />
    </>
  )
}

export function ServiceDetailSkeleton() {
  return (
    <SkeletonStatus className={styles.detail}>
      <Container className={styles.toolbar}>
        <Skeleton className={styles.back} variant="block" />
        <ShareSkeleton compact />
      </Container>
      <Container className={styles.detailLayout}>
        <Skeleton className={styles.detailMedia} variant="media" />
        <div className={styles.detailCopy}>
          <Skeleton className={styles.crumb} variant="line" />
          <Skeleton className={styles.h1} variant="block" />
          <Skeleton className={styles.lead} variant="line" />
          <Skeleton className={styles.leadShort} variant="line" />
          <Skeleton className={styles.detailPrice} variant="block" />
          <Skeleton className={styles.note} variant="line" />
          <Skeleton className={styles.heroCta} variant="block" />
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function ContactsPageSkeleton() {
  return (
    <SkeletonStatus className={styles.intro}>
      <Container>
        <Skeleton className={styles.h1} variant="block" />
        <Skeleton className={styles.lead} variant="line" />
        <ul className={styles.contactList}>
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index} className={styles.contactRow}>
              <Skeleton className={styles.contactLabel} variant="line" />
              <Skeleton className={styles.contactValue} variant="block" />
            </li>
          ))}
        </ul>
      </Container>
    </SkeletonStatus>
  )
}

export function ReviewsPageSkeleton() {
  return (
    <>
      <IntroSkeleton />
      <ReviewsSkeleton />
    </>
  )
}

export function BlogCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <SkeletonStatus>
      <Container>
        <div className={styles.blogGrid}>
          {Array.from({ length: count }, (_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function BlogPageSkeleton() {
  return (
    <>
      <div className={styles.blogIntro}>
        <Container>
          <Skeleton className={styles.blogTitle} variant="block" />
          <Skeleton className={styles.blogLead} variant="line" />
        </Container>
      </div>
      <BlogCardsSkeleton />
    </>
  )
}

export function BlogPostSkeleton() {
  return (
    <SkeletonStatus>
      <div className={styles.blogIntro}>
        <Container className={styles.postStage}>
          <div>
            <div className={styles.toolbar}>
              <Skeleton className={styles.back} variant="block" />
              <ShareSkeleton compact />
            </div>
            <Skeleton className={styles.blogTitle} variant="block" />
            <Skeleton className={styles.blogLead} variant="line" />
            <Skeleton className={styles.heroCta} variant="block" />
          </div>
          <Skeleton className={styles.postCover} variant="media" />
        </Container>
      </div>
      <Container className={styles.postBody}>
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.lead} variant="line" />
        <Skeleton className={styles.cardLineShort} variant="line" />
      </Container>
    </SkeletonStatus>
  )
}

export function AboutPageSkeleton() {
  return (
    <SkeletonStatus className={styles.intro}>
      <Container>
        <Skeleton className={styles.h1} variant="block" />
        <Skeleton className={styles.lead} variant="line" />
        <Skeleton className={styles.leadShort} variant="line" />
        <div className={styles.aboutGrid}>
          <div>
            <Skeleton className={styles.h2} variant="block" />
            <Skeleton className={styles.cardLine} variant="line" />
            <Skeleton className={styles.cardLineShort} variant="line" />
          </div>
          <div>
            <Skeleton className={styles.h2} variant="block" />
            <Skeleton className={styles.cardLine} variant="line" />
            <Skeleton className={styles.h2} variant="block" />
            <Skeleton className={styles.cardLineShort} variant="line" />
          </div>
        </div>
      </Container>
    </SkeletonStatus>
  )
}

export function LegalPageSkeleton() {
  return (
    <SkeletonStatus className={styles.legal}>
      <Container className={styles.legalInner}>
        <Skeleton className={styles.h1} variant="block" />
        <Skeleton className={styles.note} variant="line" />
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.lead} variant="line" />
        <Skeleton className={styles.h2} variant="block" />
        <Skeleton className={styles.cardLine} variant="line" />
        <Skeleton className={styles.cardLineShort} variant="line" />
      </Container>
    </SkeletonStatus>
  )
}

export function GenericPageSkeleton() {
  return <CatalogPageSkeleton />
}
