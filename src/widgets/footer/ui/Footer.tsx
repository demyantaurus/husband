import Image from 'next/image'
import Link from 'next/link'

import { PushToggle } from '@/features/push-notifications'
import { OpenLeadButton } from '@/features/submit-lead'
import { footerNav, mainNav } from '@/shared/config/navigation'
import { applyMinOrder, buildPricingNotes } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { Container } from '@/shared/ui/Container'
import { ShareButtons } from '@/shared/ui/ShareButtons'

import styles from './Footer.module.css'

type FooterProps = {
  phone?: string | null
  phoneHref?: string | null
  email?: string | null
  workHours?: string | null
  legalName?: string | null
  minOrderPrice?: number | null
}

export function Footer({ phone, phoneHref, email, workHours, legalName, minOrderPrice }: FooterProps) {
  const { amount, minVisitNoteShort } = buildPricingNotes(minOrderPrice)
  const year = new Date().getFullYear()
  const legalLinks = footerNav.filter((item) => !mainNav.some((nav) => nav.href === item.href))

  return (
    <footer className={styles.root}>
      <div className={styles.accent} aria-hidden="true" />
      <Container className={styles.inner}>
        <div className={styles.brandCol}>
          <Link href="/" className={styles.brand}>
            <Image
              src="/images/brand/logo.svg"
              alt=""
              width={40}
              height={40}
              className={styles.logo}
              unoptimized
            />
            <span>{siteConfig.name}</span>
          </Link>
          <p className={styles.tagline}>{applyMinOrder(siteConfig.description, minOrderPrice)}</p>
          <div className={styles.ctaRow}>
            <OpenLeadButton sourcePage="footer" className={styles.cta}>
              Оставить заявку
            </OpenLeadButton>
            {phone ? (
              phoneHref ? (
                <a className={styles.phone} href={`tel:${phoneHref}`}>
                  {phone}
                </a>
              ) : (
                <span className={styles.phone}>{phone}</span>
              )
            ) : null}
          </div>
          <PushToggle />
          <ShareButtons
            title={siteConfig.name}
            text={applyMinOrder(siteConfig.description, minOrderPrice)}
            tone="dark"
            className={styles.share}
          />
        </div>

        <nav className={styles.navCol} aria-label="Разделы сайта">
          <p className={styles.colTitle}>Разделы</p>
          <ul className={styles.linkList}>
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.contactCol}>
          <p className={styles.colTitle}>Связь</p>
          <ul className={styles.contactList}>
            {email ? (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            ) : null}
            {workHours ? <li className={styles.hours}>{workHours}</li> : null}
            <li className={styles.area}>Минск и Минский район</li>
            <li className={styles.area}>{minVisitNoteShort}</li>
          </ul>
          {legalLinks.length > 0 ? (
            <ul className={styles.legalList}>
              {legalLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className={styles.bottom}>
          <p className={styles.copy}>
            © {year} {legalName || siteConfig.name}
          </p>
          <p className={styles.meta}>
            Выезд от {amount} руб. по Минску · район и магазин — по договорённости · гарантия
          </p>
        </div>
      </Container>
    </footer>
  )
}
