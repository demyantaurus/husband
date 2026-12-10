import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { PricesPage } from '@/views/prices'

export const metadata: Metadata = {
  title: 'Цены на услуги мастера на час',
  description:
    'Цены «от» на сантехнику, электрику и мелкий ремонт в Минске. Итог согласуем до старта работ – без сюрпризов.',
  alternates: { canonical: '/prices' },
  openGraph: {
    title: `Цены – ${siteConfig.name}`,
    description: 'Прозрачные цены «от». Согласуем сумму до начала работ.',
    url: '/prices',
  },
}

export default function Page() {
  return <PricesPage />
}
