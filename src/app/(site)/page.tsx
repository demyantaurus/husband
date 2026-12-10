import type { Metadata } from 'next'

import { getSeoDefaults } from '@/entities/settings/api/getSettings'
import { siteConfig } from '@/shared/config/site'
import { HomePage } from '@/views/home'

export async function generateMetadata(): Promise<Metadata> {
  let description = siteConfig.description
  try {
    const seo = await getSeoDefaults()
    description = seo.defaultDescription || description
  } catch {
    // keep default
  }

  const title = `${siteConfig.name} – выездной мастер на дом в Минске`

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      type: 'website',
    },
  }
}

export default function Page() {
  return <HomePage />
}
