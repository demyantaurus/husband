import Image from 'next/image'

import { formatReviewCount } from '@/entities/review/lib/reviewStats'
import { OpenLeadButton } from '@/features/submit-lead'
import { applyMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { type MediaLike } from '@/shared/lib/media'
import { AdaptiveImage } from '@/shared/ui/AdaptiveImage'
import { Container } from '@/shared/ui/Container'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import styles from './Hero.module.css'
import { HeroHammer } from './HeroHammer'

type HeroProps = {
  brand?: string | null
  title?: string | null
  lead?: string | null
  primaryCta?: string | null
  secondaryCta?: string | null
  trustItems?: Array<{ text: string } | string> | null
  image?: MediaLike
  imageMobile?: MediaLike
  phone?: string | null
  phoneHref?: string | null
  minOrderPrice?: number | null
  rating?: number | null
  reviewCount?: number | null
  nailPromo?: {
    enabled?: boolean | null
    discountPercent?: number | null
    hitsRequired?: number | null
  } | null
}

const defaultTrust = [
  'Минск — выезд от 50 руб.',
  'Цена до старта работ',
  'Гарантия на результат',
  'Несколько задач за один выезд',
]

export function Hero({
  brand = siteConfig.name,
  title = 'Мастер на дом – когда дома что-то сломалось',
  lead = 'Опишите задачу. Уточним объём, согласуем цену до старта и приедем в удобное окно.',
  primaryCta = 'Оставить заявку',
  secondaryCta = 'Смотреть услуги',
  trustItems,
  image,
  imageMobile,
  phone,
  phoneHref,
  minOrderPrice,
  rating,
  reviewCount,
  nailPromo,
}: HeroProps) {
  const hasCmsImage = Boolean(image)
  const trusts = (
    trustItems
      ?.map((item) => (typeof item === 'string' ? item : item.text))
      .filter(Boolean) ?? defaultTrust
  ).map((text) => applyMinOrder(text, minOrderPrice))
  const nailEnabled = nailPromo?.enabled !== false

  return (
    <section className={styles.root} data-hero aria-labelledby="hero-title">
      <div className={styles.banner}>
        {hasCmsImage && image ? (
          <AdaptiveImage
            media={image}
            mobileMedia={imageMobile ?? null}
            prefer="desktop"
            mobilePrefer="tablet"
            fill
            priority
            sizes="100vw"
            className={styles.bannerImage}
            alt=""
            fallbackSrc="/images/hero-banner.jpg"
            mobileFallbackSrc="/images/hero-banner.jpg"
          />
        ) : (
          <Image
            src="/images/hero-banner.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.bannerImage}
          />
        )}
        <div className={styles.scrim} />
      </div>

      <Container className={styles.content}>
        <div className={styles.panel}>
          <div className={styles.brandRow}>
            <p className={styles.brand}>{brand || siteConfig.name}</p>
            <HeroHammer
              className={styles.hammer}
              enabled={nailEnabled}
              discountPercent={nailPromo?.discountPercent ?? 10}
              hitsRequired={nailPromo?.hitsRequired ?? 5}
            />
          </div>
          <h1 id="hero-title" className={styles.title}>
            {title}
          </h1>
          <p className={styles.lead}>{lead}</p>

          {(rating || reviewCount) && (
            <p className={styles.ratingLine}>
              <span className={styles.stars} aria-hidden="true">
                ★★★★★
              </span>
              {rating ? <strong>{rating.toFixed(1)}</strong> : null}
              {reviewCount ? <span>из {formatReviewCount(reviewCount)}</span> : null}
            </p>
          )}

          <ul className={styles.trust}>
            {trusts.map((item) => (
              <li key={item}>
                <span className={styles.check} aria-hidden="true">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <OpenLeadButton sourcePage="home">{primaryCta}</OpenLeadButton>
            {phoneHref && phone ? (
              <a className={styles.call} href={`tel:${phoneHref}`}>
                <span className={styles.callLabel}>Позвонить</span>
                <span className={styles.callPhone}>{phone}</span>
              </a>
            ) : (
              <a className={styles.callSecondary} href="#services">
                {secondaryCta}
              </a>
            )}
          </div>

          <ShareButtons
            path="/"
            title={title || siteConfig.name}
            text={lead}
            tone="dark"
            className={styles.share}
          />
        </div>
      </Container>
    </section>
  )
}
