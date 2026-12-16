'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

export function OrderStatsNavLink() {
  const pathname = usePathname()
  const active = Boolean(pathname?.includes('/order-stats'))

  return (
    <Link
      className={`nav__link${active ? ' active' : ''}`}
      href="/admin/order-stats"
      id="nav-order-stats"
      prefetch={false}
      style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, marginTop: 4 }}
    >
      {active ? <div className="nav__link-indicator" /> : null}
      <span className="nav__link-label">Статистика заказов</span>
    </Link>
  )
}
