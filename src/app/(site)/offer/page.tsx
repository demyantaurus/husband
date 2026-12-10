import type { Metadata } from 'next'

import { OfferPage } from '@/views/offer'

export const metadata: Metadata = {
  title: 'Публичный договор (оферта)',
  description:
    'Публичный договор (оферта) на выездные услуги «Мастер на час» в Минске и Минском районе.',
  alternates: { canonical: '/offer' },
  robots: { index: true, follow: true },
}

export default function Page() {
  return <OfferPage />
}
