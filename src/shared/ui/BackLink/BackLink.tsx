'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { MouseEvent } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './BackLink.module.css'

type BackLinkProps = {
  href: string
  tone?: 'light' | 'dark'
  className?: string
}

function canGoBackInApp(): boolean {
  try {
    const referrer = document.referrer
    if (!referrer || window.history.length <= 1) return false
    return new URL(referrer).origin === window.location.origin
  } catch {
    return false
  }
}

export function BackLink({ href, tone = 'light', className }: BackLinkProps) {
  const router = useRouter()

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    if (!canGoBackInApp()) return
    event.preventDefault()
    router.back()
  }

  return (
    <Link
      href={href}
      className={cn(styles.root, styles[tone], className)}
      onClick={onClick}
    >
      <span className={styles.icon} aria-hidden="true">
        ←
      </span>
      Назад
    </Link>
  )
}
