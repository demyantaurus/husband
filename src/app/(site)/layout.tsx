import type { ReactNode } from 'react'
import { getActiveAnnouncement } from '@/entities/announcement/api/getAnnouncements'
import { getReviewStats } from '@/entities/review/api/getReviews'
import { defaultHome, getHomeContent, getSiteSettings } from '@/entities/settings/api/getSettings'
import { PwaInstallPrompt, PwaRuntime } from '@/features/install-pwa'
import { PushPrompt } from '@/features/push-notifications'
import { LeadProvider } from '@/features/submit-lead'
import { applyMinOrder } from '@/shared/config/pricing'
import { PWA_EARLY_SCRIPT } from '@/shared/lib/pwa'
import { ScrollToTop } from '@/shared/ui/ScrollToTop'
import { AnnouncementBar } from '@/widgets/announcement-bar'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { MobileNav } from '@/widgets/mobile-nav'
import { TopBar } from '@/widgets/top-bar'

import '@/shared/styles/globals.css'
import styles from './layout.module.css'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, reviewStats, home, announcement] = await Promise.all([
    getSiteSettings(),
    getReviewStats(),
    getHomeContent(),
    getActiveAnnouncement(),
  ])

  return (
    <div className={styles.shell}>
      <script dangerouslySetInnerHTML={{ __html: PWA_EARLY_SCRIPT }} />
      <LeadProvider minOrderPrice={settings.minOrderPrice}>
        <ScrollToTop />
        <PwaRuntime />
        {announcement ? <AnnouncementBar announcement={announcement} /> : null}
        <TopBar
          badge={home.topBar?.badge || defaultHome.topBar.badge}
          promo={applyMinOrder(home.topBar?.promo || defaultHome.topBar.promo, settings.minOrderPrice)}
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
          minOrderPrice={settings.minOrderPrice}
        />
        <MobileNav phone={settings.phone} phoneHref={settings.phoneHref} />
        <PwaInstallPrompt />
        <PushPrompt />
      </LeadProvider>
    </div>
  )
}
