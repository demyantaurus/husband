'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { OpenLeadButton } from '@/features/submit-lead'
import { mainNav } from '@/shared/config/navigation'
import { siteConfig } from '@/shared/config/site'
import { Container } from '@/shared/ui/Container'

import styles from './Header.module.css'

type HeaderProps = {
  phone?: string | null
  phoneHref?: string | null
  rating?: number | null
  reviewCount?: number | null
}

export function Header({ phone, phoneHref, rating, reviewCount }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    const frame = requestAnimationFrame(onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <header className={styles.root} data-scrolled={scrolled || undefined}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={siteConfig.name}>
          <Image
            src="/images/brand/logo.svg"
            alt=""
            width={40}
            height={40}
            className={styles.logo}
            priority
            unoptimized
          />
          <span className={styles.brandText}>
            <span className={styles.brandMark}>М</span>
            астер на час
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Основная навигация">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className={styles.link}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.aside}>
          {rating ? (
            <p className={styles.rating} aria-label={`Рейтинг ${rating.toFixed(1)}`}>
              <span className={styles.stars}>★</span>
              <strong>{rating.toFixed(1)}</strong>
              {reviewCount ? <span className={styles.count}>({reviewCount})</span> : null}
            </p>
          ) : null}
          {phoneHref && phone ? (
            <a className={styles.phone} href={`tel:${phoneHref}`}>
              {phone}
            </a>
          ) : null}
          <OpenLeadButton className={styles.cta} sourcePage="header">
            Оставить заявку
          </OpenLeadButton>
          {phoneHref ? (
            <a
              className={styles.mobileCall}
              href={`tel:${phoneHref}`}
              aria-label={phone ? `Позвонить ${phone}` : 'Позвонить'}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C10.9 18.5 5.5 13.1 5 5.6A1.5 1.5 0 0 1 6.5 4z" />
              </svg>
            </a>
          ) : null}
        </div>
      </Container>
    </header>
  )
}
