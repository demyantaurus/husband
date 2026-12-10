import type { Metadata } from 'next'

import { PrivacyPage } from '@/views/privacy'

export const metadata: Metadata = {
  title: 'Политика конфиденциальности',
  description:
    'Политика обработки персональных данных заявок и отзывов на сайте «Мастер на час» (Минск, РБ).',
  alternates: { canonical: '/privacy' },
  robots: { index: true, follow: true },
}

export default function Page() {
  return <PrivacyPage />
}
