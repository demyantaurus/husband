import { getReviewStats } from '@/entities/review/api/getReviews'
import {
  defaultHome,
  getHomeContent,
  getSiteSettings,
} from '@/entities/settings/api/getSettings'
import { LeadProvider } from '@/features/submit-lead'
import { fontClassNames } from '@/shared/config/fonts'
import { applyMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { MobileNav } from '@/widgets/mobile-nav'
import { TopBar } from '@/widgets/top-bar'

import { NotFoundView } from './NotFoundView'
import styles from './NotFoundScreen.module.css'

import '@/shared/styles/globals.css'

async function NotFoundChrome() {
  const [settings, reviewStats, home] = await Promise.all([
    getSiteSettings(),
    getReviewStats(),
    getHomeContent(),
  ])

  return (
    <div className={`${styles.shell} ${fontClassNames}`}>
      <LeadProvider minOrderPrice={settings.minOrderPrice}>
        <TopBar
          badge={home.topBar?.badge || defaultHome.topBar.badge}
          promo={applyMinOrder(
            home.topBar?.promo || defaultHome.topBar.promo,
            settings.minOrderPrice,
          )}
        />
        <Header
          phone={settings.phone}
          phoneHref={settings.phoneHref}
          rating={reviewStats.average}
          reviewCount={reviewStats.count || null}
        />
        <main className={styles.main}>
          <NotFoundView phone={settings.phone} phoneHref={settings.phoneHref} />
        </main>
        <Footer
          phone={settings.phone}
          phoneHref={settings.phoneHref}
          email={settings.email}
          workHours={settings.workHours}
          legalName={settings.legalName}
          minOrderPrice={settings.minOrderPrice}
        />
        <MobileNav phone={settings.phone} phoneHref={settings.phoneHref} />
      </LeadProvider>
    </div>
  )
}

export async function NotFoundScreen({ document = false }: { document?: boolean }) {
  const chrome = <NotFoundChrome />

  if (!document) return chrome

  return (
    <html lang={siteConfig.language} className={fontClassNames}>
      <body>{chrome}</body>
    </html>
  )
}
