import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getServiceBySlug, getServices } from '@/entities/service/api/getServices'
import { siteConfig } from '@/shared/config/site'
import { ServiceDetailPage } from '@/views/service-detail'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  try {
    const services = await getServices()
    return services.map((service) => ({ slug: service.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) notFound()

  const title = service.seo?.title || service.title
  const description = service.seo?.description || service.shortDescription

  const ogTitle = `${title} – ${siteConfig.name}`

  return {
    title,
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      title: ogTitle,
      description,
      url: `/services/${slug}`,
      type: 'website',
    },
    twitter: {
      title: ogTitle,
      description,
    },
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  return <ServiceDetailPage slug={slug} />
}
