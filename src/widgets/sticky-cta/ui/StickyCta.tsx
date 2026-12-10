'use client'

import { useEffect, useState } from 'react'

import { OpenLeadButton } from '@/features/submit-lead'

import styles from './StickyCta.module.css'

type StickyCtaProps = {
  phoneHref?: string | null
  phone?: string | null
}

export function StickyCta({ phoneHref, phone }: StickyCtaProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('[data-hero]')
    if (!hero) {
      const frame = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setVisible(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '-12% 0px 0px 0px' },
    )

    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.root} data-visible={visible || undefined}>
      {phoneHref ? (
        <a className={styles.phone} href={`tel:${phoneHref}`}>
          <span className={styles.phoneFull}>{phone || 'Позвонить'}</span>
          <span className={styles.phoneShort}>Позвонить</span>
        </a>
      ) : null}
      <OpenLeadButton className={styles.button} sourcePage="sticky-cta">
        Оставить заявку
      </OpenLeadButton>
    </div>
  )
}