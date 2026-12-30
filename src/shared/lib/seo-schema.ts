import { applyMinOrder, formatMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'

type LocalBusinessInput = {
  phone?: string | null
  email?: string | null
  address?: string | null
  areaServed?: string | null
  ratingValue?: number | null
  reviewCount?: number | null
  minOrderPrice?: number | null
  workHours?: string | null
  sameAs?: string[] | null
}

type SettingsLike = {
  phone?: string | null
  phoneHref?: string | null
  email?: string | null
  address?: string | null
  serviceArea?: string | null
  minOrderPrice?: number | null
  workHours?: string | null
  telegram?: string | null
  whatsapp?: string | null
}

function telegramHref(value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  return `https://t.me/${value.replace(/^@/, '')}`
}

export function sameAsFromSettings(settings: SettingsLike): string[] {
  const links: string[] = []
  if (settings.telegram?.trim()) links.push(telegramHref(settings.telegram.trim()))
  if (settings.whatsapp?.trim() && /^https?:\/\//i.test(settings.whatsapp.trim())) {
    links.push(settings.whatsapp.trim())
  }
  return links
}

export function localBusinessInputFromSettings(
  settings: SettingsLike,
  stats?: { average?: number | null; count?: number | null },
): LocalBusinessInput {
  return {
    phone: settings.phoneHref || settings.phone,
    email: settings.email,
    address: settings.address,
    areaServed: settings.serviceArea,
    minOrderPrice: settings.minOrderPrice,
    workHours: settings.workHours,
    sameAs: sameAsFromSettings(settings),
    ratingValue: stats?.average,
    reviewCount: stats?.count || null,
  }
}

function openingHoursFromWorkHours(workHours?: string | null) {
  if (!workHours?.trim()) return null
  const match = workHours.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/)
  if (!match) return { text: workHours.trim() }

  const opens = `${match[1].padStart(2, '0')}:${match[2]}`
  const closes = `${match[3].padStart(2, '0')}:${match[4]}`
  const allWeek = /пн\s*[–-]\s*вс/i.test(workHours)

  return {
    text: allWeek ? `Mo-Su ${opens}-${closes}` : workHours.trim(),
    opens,
    closes,
    allWeek,
  }
}

export function buildOrganizationSchema(minOrderPrice?: number | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    alternateName: [...siteConfig.seoAliases],
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/brand/logo.svg`,
    description: applyMinOrder(siteConfig.description, minOrderPrice),
  }
}

export function buildWebSiteSchema(minOrderPrice?: number | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    alternateName: [...siteConfig.seoAliases],
    url: siteConfig.url,
    inLanguage: siteConfig.language,
    description: applyMinOrder(siteConfig.description, minOrderPrice),
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
  }
}

export function buildLocalBusinessSchema(input: LocalBusinessInput = {}) {
  const { minOrderPrice } = input
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${siteConfig.url}/#business`,
    name: siteConfig.name,
    alternateName: [...siteConfig.seoAliases],
    description: applyMinOrder(siteConfig.description, minOrderPrice),
    url: siteConfig.url,
    image: `${siteConfig.url}/images/hero-banner.jpg`,
    priceRange: `от ${formatMinOrder(minOrderPrice)} руб.`,
    areaServed: [
      { '@type': 'City', name: 'Минск' },
      { '@type': 'AdministrativeArea', name: 'Минский район' },
    ],
  }

  if (input.phone) schema.telephone = input.phone
  if (input.email) schema.email = input.email
  if (input.sameAs && input.sameAs.length > 0) schema.sameAs = input.sameAs
  if (input.address) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: input.address,
      addressLocality: 'Минск',
      addressCountry: 'BY',
    }
  } else {
    schema.address = {
      '@type': 'PostalAddress',
      addressLocality: 'Минск',
      addressCountry: 'BY',
    }
  }
  if (input.areaServed) {
    schema.areaServed = [
      { '@type': 'City', name: 'Минск' },
      { '@type': 'AdministrativeArea', name: 'Минский район' },
      input.areaServed,
    ]
  }

  const hours = openingHoursFromWorkHours(input.workHours)
  if (hours?.text) schema.openingHours = hours.text
  if (hours && 'opens' in hours && hours.allWeek) {
    schema.openingHoursSpecification = {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: hours.opens,
      closes: hours.closes,
    }
  }

  if (input.ratingValue && input.reviewCount) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(input.ratingValue.toFixed(1)),
      reviewCount: input.reviewCount,
      bestRating: 5,
      worstRating: 1,
    }
  }

  return schema
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  }
}

export function buildServiceSchema(input: {
  name: string
  description: string
  path: string
  priceFrom: number
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: `${siteConfig.url}${input.path}`,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${siteConfig.url}/#business`,
      name: siteConfig.name,
      url: siteConfig.url,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BYN',
      price: String(input.priceFrom),
      availability: 'https://schema.org/InStock',
    },
    areaServed: [
      { '@type': 'City', name: 'Минск' },
      { '@type': 'AdministrativeArea', name: 'Минский район' },
    ],
  }
}

export function buildServiceListSchema(
  services: Array<{ name: string; path: string; priceFrom: number }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Услуги – ${siteConfig.name}`,
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: service.name,
      url: `${siteConfig.url}${service.path}`,
      item: {
        '@type': 'Service',
        name: service.name,
        url: `${siteConfig.url}${service.path}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BYN',
          price: String(service.priceFrom),
        },
      },
    })),
  }
}

export function buildFaqSchema(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function buildReviewsSchema(
  reviews: Array<{ authorName: string; text: string; rating: number }>,
) {
  return reviews.map((review) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: review.authorName,
    },
    reviewBody: review.text,
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
    itemReviewed: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${siteConfig.url}/#business`,
      name: siteConfig.name,
    },
  }))
}
