import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { AboutPage } from '@/views/about'

export const metadata: Metadata = {
  title: 'О нас – мастер на час в Минске',
  description:
    'Кто выполняет работы, как устроен выезд и зона обслуживания: Минск и Минский район.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: `О нас – ${siteConfig.name}`,
    description: 'Выездной мастер для бытовых задач по Минску и Минскому району.',
    url: '/about',
  },
}

export default function Page() {
  return <AboutPage />
}
