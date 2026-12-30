import type { Metadata } from 'next'

import { NotFoundScreen } from '@/views/not-found'

export const metadata: Metadata = {
  title: 'Страница не найдена',
  description: 'Такой страницы нет. Вернитесь на главную или откройте каталог услуг.',
  robots: { index: false, follow: true },
}

export default function GlobalNotFound() {
  return <NotFoundScreen document />
}
