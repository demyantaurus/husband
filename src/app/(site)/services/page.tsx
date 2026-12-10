import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { ServicesPage } from '@/views/services'

export const metadata: Metadata = {
  title: 'Услуги мастера на час в Минске',
  description:
    'Каталог услуг мастера на час. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Поездка в магазин за материалами — по договорённости.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: `Услуги – ${siteConfig.name}`,
    description:
      'Сантехника, электрика, мебель. Минск — выезд от 50 руб.; район и магазин — по договорённости.',
    url: '/services',
  },
}

export default function Page() {
  return <ServicesPage />
}
