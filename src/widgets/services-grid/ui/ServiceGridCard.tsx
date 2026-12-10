import Link from 'next/link'

import { formatPriceFrom } from '@/shared/lib/format'
import { serviceFallbackImageSrc } from '@/shared/lib/service-fallback-image'
import { AdaptiveImage } from '@/shared/ui/AdaptiveImage'

import type { ServiceCard } from './ServicesGrid'
import styles from './ServicesGrid.module.css'

export function ServiceGridCard({ service }: { service: ServiceCard }) {
  return (
    <Link href={`/services/${service.slug}`} className={styles.card}>
      <div className={styles.media}>
        <div className={styles.mediaImg}>
          <AdaptiveImage
            media={service.image ?? null}
            mobileMedia={service.imageMobile ?? null}
            prefer="card"
            mobilePrefer="card"
            sizes="(max-width: 768px) 100vw, 33vw"
            alt={service.title}
            fallbackSrc={serviceFallbackImageSrc(service.slug)}
            mobileFallbackSrc={serviceFallbackImageSrc(service.slug)}
          />
        </div>
      </div>
      <div className={styles.body}>
        {service.categoryTitle ? (
          <p className={styles.category}>{service.categoryTitle}</p>
        ) : null}
        <h3>{service.title}</h3>
        <p className={styles.desc}>{service.shortDescription}</p>
        <div className={styles.footer}>
          <p className={styles.price}>
            <span className={styles.priceEm}>{formatPriceFrom(service.priceFrom)}</span>
          </p>
          <span className={styles.more}>Подробнее</span>
        </div>
      </div>
    </Link>
  )
}