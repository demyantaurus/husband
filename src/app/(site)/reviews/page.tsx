import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { ReviewsPage } from '@/views/reviews'

export const metadata: Metadata = {
  title: 'Отзывы о мастере на час',
  description:
    'Реальные отзывы клиентов после выезда мастера на дом в Минске. Оставьте свой отзыв – опубликуем после проверки.',
  alternates: { canonical: '/reviews' },
  openGraph: {
    title: `Отзывы – ${siteConfig.name}`,
    description: 'Что говорят клиенты после выезда мастера.',
    url: '/reviews',
  },
}

export default function Page() {
  return <ReviewsPage />
}
