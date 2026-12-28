'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'
import React from 'react'

function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

export function OrderStatsNavLink() {
  const pathname = usePathname()
  const hydrated = useHydrated()
  const active = hydrated && Boolean(pathname?.includes('/order-stats'))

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