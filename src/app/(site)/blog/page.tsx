import type { Metadata } from 'next'

import { defaultBlogSettings, getBlogSettings } from '@/entities/settings/api/getBlogSettings'
import { siteConfig } from '@/shared/config/site'
import { BlogPage } from '@/views/blog'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getBlogSettings()
  const title = settings.title || defaultBlogSettings.title
  const description = settings.lead || defaultBlogSettings.lead

  return {
    title,
    description,
    alternates: { canonical: '/blog' },
    openGraph: {
      title: `${title} – ${siteConfig.name}`,
      description,
      url: '/blog',
    },
  }
}

export default function Page() {
  return <BlogPage />
}
