import type { Metadata } from 'next'

import { siteConfig } from '@/shared/config/site'
import { ContactsPage } from '@/views/contacts'

export const metadata: Metadata = {
  title: 'Контакты – вызвать мастера на час',
  description:
    'Телефон, мессенджеры и форма заявки. Вызвать мастера на час в Минске и Минском районе.',
  alternates: { canonical: '/contacts' },
  openGraph: {
    title: `Контакты – ${siteConfig.name}`,
    description: 'Свяжитесь удобным способом или оставьте заявку – перезвоним.',
    url: '/contacts',
  },
}

export default function Page() {
  return <ContactsPage />
}
