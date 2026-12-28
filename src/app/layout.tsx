import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'

import { getSeoDefaults } from '@/entities/settings/api/getSettings'
import { withMinOrder } from '@/shared/api/minOrder'
import { siteConfig } from '@/shared/config/site'
import { absoluteMediaUrl, type MediaLike } from '@/shared/lib/media'
import { fontClassNames } from '@/shared/config/fonts'
import { Analytics } from '@/shared/ui/Analytics'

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
    icons: {
      icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/pwa/apple-touch-icon.png', sizes: '180x180' }],
    },
    appleWebApp: {
      capable: true,
      title: siteConfig.shortName,
      statusBarStyle: 'default',
    },
    // Do NOT set canonical here – each route must declare its own.
  }
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={siteConfig.language} className={fontClassNames}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
