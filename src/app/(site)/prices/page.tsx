import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { PricesPage } from '@/views/prices'

export const metadata: Metadata = {
  title: 'Цены на услуги мастера на час',
  description:
    'Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.',
  alternates: { canonical: '/prices' },
  openGraph: {
    title: `Цены – ${siteConfig.name}`,
    description:
      'Минск — выезд от 50 руб. Район и поездка в магазин за материалами — по договорённости.',
    url: '/prices',
  },
}

export default function Page() {
  return <PricesPage />
}
