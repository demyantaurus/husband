import type { Metadata } from 'next'

import { getSiteSettings } from '@/entities/settings/api/getSettings'
import { NotFoundView } from '@/views/not-found'

export const metadata: Metadata = {
  title: 'Страница не найдена',
  robots: { index: false, follow: true },
}

export default async function NotFound() {
  let phone: string | null | undefined
  let phoneHref: string | null | undefined

  try {
    const settings = await getSiteSettings()
    phone = settings.phone
    phoneHref = settings.phoneHref
  } catch {
    // CMS may be unavailable on a missing route – still show the 404.
  }

  return <NotFoundView phone={phone} phoneHref={phoneHref} />
}
