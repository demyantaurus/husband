import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './ScrollReveal.module.css'

type ScrollRevealProps = {
  children: ReactNode
  className?: string
}

/** Scroll-driven reveal — no client JS (reduces main-thread work on section headers). */
export function ScrollReveal({ children, className }: ScrollRevealProps) {
  return <div className={cn(styles.root, className)}>{children}</div>
}