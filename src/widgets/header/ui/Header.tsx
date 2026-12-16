'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { OpenLeadButton } from '@/features/submit-lead'
import { mainNav } from '@/shared/config/navigation'
import { siteConfig } from '@/shared/config/site'
import { lockBodyScroll } from '@/shared/lib/lock-body-scroll'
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
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    const frame = requestAnimationFrame(onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const unlock = lockBodyScroll()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 960px)').matches) {
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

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
          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={styles.menuBtnLabel}>{menuOpen ? 'Закрыть' : 'Меню'}</span>
            <span className={styles.burger} data-open={menuOpen || undefined} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </Container>

      {menuOpen ? (
        <button
          type="button"
          className={styles.overlay}
          aria-label="Закрыть меню"
          tabIndex={-1}
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div
        id="mobile-nav"
        className={styles.mobilePanel}
        data-open={menuOpen || undefined}
        data-scroll-lock-scrollable
        hidden={!menuOpen}
      >
        <Container className={styles.mobileInner}>
          <nav className={styles.mobileNav} aria-label="Мобильная навигация">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={styles.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {phoneHref && phone ? (
            <a className={styles.mobilePhone} href={`tel:${phoneHref}`}>
              {phone}
            </a>
          ) : null}
          <OpenLeadButton
            className={styles.mobileCta}
            sourcePage="header"
            onClick={() => setMenuOpen(false)}
          >
            Оставить заявку
          </OpenLeadButton>
        </Container>
      </div>
    </header>
  )
}
