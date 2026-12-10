import type { ReactNode } from 'react'
import { Onest, Unbounded } from 'next/font/google'

import { getActiveAnnouncement } from '@/entities/announcement/api/getAnnouncements'
import { getReviewStats } from '@/entities/review/api/getReviews'
import { defaultHome, getHomeContent, getSiteSettings } from '@/entities/settings/api/getSettings'
import { LeadProvider } from '@/features/submit-lead'
import { ScrollToTop } from '@/shared/ui/ScrollToTop'
import { AnnouncementBar } from '@/widgets/announcement-bar'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { StickyCta } from '@/widgets/sticky-cta'
import { TopBar } from '@/widgets/top-bar'

import '@/shared/styles/globals.css'
import styles from './layout.module.css'

export const dynamic = 'force-dynamic'

const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-unbounded',
  display: 'swap',
  weight: ['600', '700', '800'],
})

const onest = Onest({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-onest',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, reviewStats, home, announcement] = await Promise.all([
    getSiteSettings(),
    getReviewStats(),
    getHomeContent(),
    getActiveAnnouncement(),
  ])

  return (
    <div className={`${unbounded.variable} ${onest.variable} ${styles.shell}`}>
      <LeadProvider>
        <ScrollToTop />
        {announcement ? <AnnouncementBar announcement={announcement} /> : null}
        <TopBar
          badge={home.topBar?.badge || defaultHome.topBar.badge}
          promo={home.topBar?.promo || defaultHome.topBar.promo}
        />
        <Header
          phone={settings.phone}
          phoneHref={settings.phoneHref}
          rating={reviewStats.average}
          reviewCount={reviewStats.count || null}
        />
        <main className={styles.main}>{children}</main>
        <Footer
          phone={settings.phone}
          phoneHref={settings.phoneHref}
          email={settings.email}
          workHours={settings.workHours}
          legalName={settings.legalName}
        />
        <StickyCta phone={settings.phone} phoneHref={settings.phoneHref} />
      </LeadProvider>
    </div>
  )
}
