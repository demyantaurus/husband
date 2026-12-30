import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'

import { getActiveAnnouncement } from '@/entities/announcement/api/getAnnouncements'
import { getReviewStats } from '@/entities/review/api/getReviews'
import {
  defaultHome,
  getHomeContent,
  getSeoDefaults,
  getSiteSettings,
} from '@/entities/settings/api/getSettings'
import { withMinOrder } from '@/shared/api/minOrder'
import { PwaInstallPrompt, PwaRuntime } from '@/features/install-pwa'
import { PushPrompt } from '@/features/push-notifications'
import { LeadProvider } from '@/features/submit-lead'
import { applyMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { fontClassNames } from '@/shared/config/fonts'
import { absoluteMediaUrl, type MediaLike } from '@/shared/lib/media'
import { PWA_EARLY_SCRIPT } from '@/shared/lib/pwa'
import { Analytics } from '@/shared/ui/Analytics'
import { ScrollToTop } from '@/shared/ui/ScrollToTop'
import { AnnouncementBar } from '@/widgets/announcement-bar'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { MobileNav } from '@/widgets/mobile-nav'
import { TopBar } from '@/widgets/top-bar'

import '@/shared/styles/globals.css'
import styles from './layout.module.css'

export const revalidate = 60

export const viewport: Viewport = {
  themeColor: '#17222A',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  let description: string = await withMinOrder(siteConfig.description)
  let titleTemplate = `%s – ${siteConfig.name}`
  let keywords: string[] = [...siteConfig.seoAliases]
  let ogImage: string | undefined

  try {
    const seo = await getSeoDefaults()
    description = seo.defaultDescription || description
    titleTemplate = seo.titleTemplate || titleTemplate
    if (typeof seo.keywords === 'string' && seo.keywords.trim()) {
      keywords = seo.keywords
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    }
    if (seo.ogImage && typeof seo.ogImage === 'object') {
      const url = absoluteMediaUrl((seo.ogImage as MediaLike)?.url)
      if (url) ogImage = url
    }
  } catch {
    // DB may be unavailable during some build edges – keep defaults.
  }

  const defaultTitle = `${siteConfig.name} – выездной мастер на дом в Минске`

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: defaultTitle,
      template: titleTemplate.includes('%s') ? titleTemplate : `%s – ${siteConfig.name}`,
    },
    description,
    keywords,
    alternates: {
      types: {
        'text/plain': '/llms.txt',
      },
    },
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title: defaultTitle,
      description,
      url: siteConfig.url,
      images: ogImage
        ? [{ url: ogImage, width: 1200, height: 630, alt: siteConfig.name }]
        : [{ url: '/images/hero-banner.jpg', width: 1280, height: 720, alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description,
      images: ogImage ? [ogImage] : ['/images/hero-banner.jpg'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    other: {
      'llms-txt': `${siteConfig.url}/llms.txt`,
    },
    icons: {
      icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/pwa/apple-touch-icon.png', sizes: '180x180' }],
    },
    appleWebApp: {
      capable: true,
      title: siteConfig.shortName,
      statusBarStyle: 'default',
    },
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, reviewStats, home, announcement] = await Promise.all([
    getSiteSettings(),
    getReviewStats(),
    getHomeContent(),
    getActiveAnnouncement(),
  ])

  return (
    <html lang={siteConfig.language} className={fontClassNames}>
      <body>
        <div className={styles.shell}>
          <script dangerouslySetInnerHTML={{ __html: PWA_EARLY_SCRIPT }} />
          <LeadProvider minOrderPrice={settings.minOrderPrice}>
            <ScrollToTop />
            <PwaRuntime />
            {announcement ? <AnnouncementBar announcement={announcement} /> : null}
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
        <Analytics />
      </body>
    </html>
  )
}