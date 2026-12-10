import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

import {
  resolvePublicSiteUrl,
  vercelBlobStoreHostname,
} from './src/shared/config/env'

const siteUrl = resolvePublicSiteUrl()

function siteHostnameFromUrl(url: string): string | null {
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}

const hostname = siteHostnameFromUrl(siteUrl)

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  {
    protocol: 'http',
    hostname: 'localhost',
    pathname: '/**',
  },
  {
    protocol: 'http',
    hostname: '127.0.0.1',
    pathname: '/**',
  },
]

if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
  remotePatterns.push({
    protocol: 'https',
    hostname,
    pathname: '/**',
  })
}

const blobHost = vercelBlobStoreHostname()
if (blobHost) {
  remotePatterns.push({
    protocol: 'https',
    hostname: blobHost,
    pathname: '/**',
  })
}

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  output: 'standalone',
  env: {
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  serverExternalPackages: ['heic-convert', 'sharp'],
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Do not use hostname wildcards except Vercel Blob's documented store host pattern.
    remotePatterns,
  },
}

export default withPayload(nextConfig)