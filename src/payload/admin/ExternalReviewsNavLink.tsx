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

export function ExternalReviewsNavLink() {
  const pathname = usePathname()
  const hydrated = useHydrated()
  const active = hydrated && pathname === '/admin/external-reviews'

  return (
    <Link
      className={`nav__link${active ? ' active' : ''}`}
      href="/admin/external-reviews"
      id="nav-external-reviews"
      prefetch={false}
      style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}
    >
      {active ? <div className="nav__link-indicator" /> : null}
      <span className="nav__link-label">Отзывы с площадок</span>
    </Link>
  )
}
