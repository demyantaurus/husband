import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getServiceBySlug } from '@/entities/service/api/getServices'
import { OpenLeadButton } from '@/features/submit-lead'
import { formatPriceFrom } from '@/shared/lib/format'
import { asMedia } from '@/shared/lib/media'
import { serviceFallbackImageSrc } from '@/shared/lib/service-fallback-image'
import { buildBreadcrumbSchema, buildServiceSchema } from '@/shared/lib/seo-schema'
import { AdaptiveImage } from '@/shared/ui/AdaptiveImage'
import { BackLink } from '@/shared/ui/BackLink'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { MinVisitNote } from '@/shared/ui/MinVisitNote'
import { LeadSectionSkeleton } from '@/shared/ui/PageSkeleton'
import { RichText } from '@/shared/ui/RichText'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { Skeleton } from '@/shared/ui/Skeleton'
import { LeadSection } from '@/widgets/lead-section'

import { galleryItems } from '../lib/galleryItems'
import styles from './ServiceDetailPage.module.css'

type ServiceDetailPageProps = {
  slug: string
}

export async function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const service = await getServiceBySlug(slug)
  if (!service) notFound()

  const image = asMedia(service.image)
  const imageMobile = asMedia(service.imageMobile)
  const fallback = serviceFallbackImageSrc(slug)
  const categoryTitle =
    service.category && typeof service.category === 'object' ? service.category.title : null
  const gallery = galleryItems(service.gallery)
  const path = `/services/${slug}`

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Главная', path: '/' },
          { name: 'Услуги', path: '/services' },
          { name: service.title, path },
        ])}
      />
      <JsonLd
        data={buildServiceSchema({
          name: service.title,
          description: service.shortDescription,
          path,
          priceFrom: service.priceFrom,
        })}
      />

      <article className={styles.root}>
        <Container className={styles.toolbar}>
          <BackLink href="/services" />
          <ShareButtons
            path={path}
            title={service.title}
            text={service.shortDescription}
            align="end"
            compact
            className={styles.share}
          />
        </Container>
        <Container className={styles.layout}>
          <div className={styles.mediaCol}>
            <div className={styles.media}>
              <AdaptiveImage
                media={image}
                mobileMedia={imageMobile}
                prefer="tablet"
                mobilePrefer="card"
                sizes="(max-width: 900px) 100vw, 50vw"
                alt={service.title}
                priority
                fallbackSrc={fallback}
                mobileFallbackSrc={fallback}
              />
            </div>

            {gallery.length > 0 ? (
              <ul className={styles.gallery}>
                {gallery.map((item) => (
                  <li key={item.key} className={styles.galleryItem}>
                    <AdaptiveImage
                      media={item.desktop}
                      mobileMedia={item.mobile}
                      prefer="card"
                      mobilePrefer="card"
                      sizes="(max-width: 900px) 45vw, 18vw"
                      alt={`${service.title} — фото работ`}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className={styles.content}>
            <p className={styles.crumb}>
              <Link href="/services">Услуги</Link>
              {categoryTitle ? <span> / {categoryTitle}</span> : null}
            </p>
            <h1>{service.title}</h1>
            <p className={styles.short}>{service.shortDescription}</p>
            <p className={styles.price}>{formatPriceFrom(service.priceFrom)}</p>
            <Suspense fallback={<Skeleton className={styles.noteSkeleton} variant="line" />}>
              <MinVisitNote className={styles.minNote} />
            </Suspense>
            {service.duration ? <p className={styles.meta}>Срок: {service.duration}</p> : null}
            <OpenLeadButton
              serviceId={String(service.id)}
              serviceTitle={service.title}
              sourcePage={path}
            >
              Заказать услугу
            </OpenLeadButton>

            {service.description ? (
              <div className={styles.body}>
                <RichText data={service.description} />
              </div>
            ) : null}
          </div>
        </Container>
      </article>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection
          title={`Заказать: ${service.title}`}
          lead="Услуга уже выбрана — осталось оставить контакты. Цену и объём уточним до выезда."
          sourcePage={path}
          serviceId={String(service.id)}
          serviceTitle={service.title}
        />
      </Suspense>
    </>
  )
}
