import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'

import { withMinOrder } from '@/shared/api/minOrder'
import { siteConfig } from '@/shared/config/site'

export const dynamic = 'force-dynamic'

async function manifestOrigin(): Promise<string> {
  const headerStore = await headers()
  const host =
    headerStore.get('x-forwarded-host')?.split(',')[0]?.trim() || headerStore.get('host')?.trim()
  if (!host) return siteConfig.url.replace(/\/$/, '')
  const forwarded = headerStore.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const proto =
    forwarded || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return `${proto}://${host}`
}

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const origin = await manifestOrigin()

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
    related_applications: [{ platform: 'webapp', url: `${origin}/manifest.webmanifest` }],
    prefer_related_applications: false,
  }
}
