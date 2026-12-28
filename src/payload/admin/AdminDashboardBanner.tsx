import Link from 'next/link'
import React from 'react'

const QUICK = [
  {
    href: '/admin/collections/leads',
    title: 'Заявки',
    desc: 'Новые лиды и статусы',
  },
  {
    href: '/admin/collections/services',
    title: 'Услуги',
    desc: 'Цены и описания',
  },
  {
    href: '/admin/collections/posts',
    title: 'Блог',
    desc: 'Статьи и обложки',
  },
  {
    href: '/admin/collections/media',
    title: 'Медиа',
    desc: 'Фото в Vercel Blob',
  },
  {
    href: '/admin/collections/reviews',
    title: 'Отзывы',
    desc: 'Модерация',
  },
  {
    href: '/admin/external-reviews',
    title: 'Площадки',
    desc: 'Куфар, Онлайнер и другие',
  },
  {
    href: '/admin/globals/site-settings',
    title: 'Настройки',
    desc: 'Телефон и контакты',
  },
] as const

export function AdminDashboardBanner() {
  return (
    <section className="brigade-dash" aria-label="Быстрый старт">
      <div className="brigade-dash__hero">
        <div>
          <p className="brigade-dash__eyebrow">Кабинет бригады</p>
          <h2 className="brigade-dash__title">Сегодняшние задачи</h2>
          <p className="brigade-dash__lead">
            Разбирайте заявки, обновляйте прайс и публикуйте контент. Картинки из
            медиа сохраняются в Vercel Blob.
          </p>
        </div>
        <div className="brigade-dash__actions">
          <Link className="brigade-dash__chip" href="/admin/collections/leads" prefetch={false}>
            К заявкам
          </Link>
          <Link
            className="brigade-dash__chip brigade-dash__chip--ghost"
            href="/admin/order-stats"
            prefetch={false}
          >
            Статистика
          </Link>
          <a
            className="brigade-dash__chip brigade-dash__chip--ghost"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Открыть сайт
          </a>
        </div>
      </div>

      <div className="brigade-dash__grid">
        {QUICK.map((item) => (
          <Link key={item.href} className="brigade-dash__tile" href={item.href} prefetch={false}>
            <strong>{item.title}</strong>
            <span>{item.desc}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
