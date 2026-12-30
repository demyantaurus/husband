import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './Skeleton.module.css'

type SkeletonProps = {
  className?: string
  variant?: 'line' | 'block' | 'circle' | 'media'
  width?: string
  height?: string
}

export function Skeleton({
  className,
  variant = 'block',
  width,
  height,
}: SkeletonProps) {
  const style: CSSProperties | undefined =
    width || height ? { width, height } : undefined

  return (
    <span
      className={cn(styles.root, styles[variant], className)}
      style={style}
      aria-hidden="true"
    />
  )
}

type SkeletonStatusProps = {
  children: ReactNode
  className?: string
  label?: string
}

export function SkeletonStatus({
  children,
  className,
  label = 'Загрузка…',
}: SkeletonStatusProps) {
  return (
    <div className={className} aria-busy="true" aria-live="polite">
      <span className={styles.srOnly}>{label}</span>
      {children}
    </div>
  )
}
