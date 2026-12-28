import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.dirname(fileURLToPath(import.meta.url))
const adminTranslationProvider = path.resolve(
  repoRoot,
  'src/payload/admin/translationProvider.tsx',
)

function siteHostname(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL
  if (!raw) return null
  try {
    return new URL(raw).hostname
  } catch {
    return null
  }
}

const hostname = siteHostname()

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

// Vercel Blob public store (store_PTJunF1pRjdeQwMA → PTJunF1pRjdeQwMA.public…)
remotePatterns.push({
  protocol: 'https',
  hostname: 'PTJunF1pRjdeQwMA.public.blob.vercel-storage.com',
  pathname: '/**',
})

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      {
        source: '/favicon.ico',
        destination: '/favicon.svg',
        permanent: false,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ]
  },
  experimental: {
    optimizePackageImports: ['swiper'],
  },
  webpack: (webpackConfig, { isServer }) => {
    if (!isServer) {
      webpackConfig.resolve ??= {}
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        '@payloadcms/ui/dist/providers/Translation/index.js': adminTranslationProvider,
      }
    }
    return webpackConfig
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Do not use hostname wildcards — opens Image Optimizer to DoS.
    remotePatterns,
  },
}

export default withPayload(nextConfig)
