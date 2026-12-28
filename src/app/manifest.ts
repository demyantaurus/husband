import type { MetadataRoute } from 'next'

import { withMinOrder } from '@/shared/api/minOrder'
import { siteConfig } from '@/shared/config/site'

export const dynamic = 'force-dynamic'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  return {
    id: '/',
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: await withMinOrder(siteConfig.description),
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F4F7FA',
    theme_color: '#17222A',
    lang: 'ru',
    categories: ['lifestyle', 'utilities'],
    icons: [
      { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/pwa/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      { name: 'Услуги', url: '/services' },
      { name: 'Цены', url: '/prices' },
    ],
    related_applications: [
      { platform: 'webapp', url: `${siteConfig.url.replace(/\/$/, '')}/manifest.webmanifest` },
    ],
    prefer_related_applications: false,
  }
}
