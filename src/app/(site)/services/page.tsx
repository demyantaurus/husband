import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { ServicesPage } from '@/views/services'

export const metadata: Metadata = {
  title: 'Услуги мастера на час в Минске',
  description:
    'Каталог услуг: сантехника, электрика, сборка мебели и мелкий ремонт. Мастер на час – выезд по Минску и Минскому району.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: `Услуги – ${siteConfig.name}`,
    description:
      'Сантехника, электрика, мебель и мелкий бытовой ремонт с выездом на дом в Минске.',
    url: '/services',
  },
}

export default function Page() {
  return <ServicesPage />
}
