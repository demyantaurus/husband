import type { Metadata } from 'next'

import { getMinOrder } from '@/shared/api/minOrder'
import { buildPricingNotes } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { PricesPage } from '@/views/prices'

export async function generateMetadata(): Promise<Metadata> {
  const { amount, pricingTermsNote } = buildPricingNotes(await getMinOrder())
  return {
    title: 'Цены на услуги мастера на час',
    description: pricingTermsNote,
    alternates: { canonical: '/prices' },
    openGraph: {
      title: `Цены – ${siteConfig.name}`,
      description: `Минск — выезд от ${amount} руб. Район и поездка в магазин за материалами — по договорённости.`,
      url: '/prices',
    },
  }
}

export default function Page() {
  return <PricesPage />
}
