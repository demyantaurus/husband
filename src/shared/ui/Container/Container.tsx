import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './Container.module.css'

type ContainerProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'main' | 'header' | 'footer'
  wide?: boolean
}

export function Container({
  children,
  className,
  as: Tag = 'div',
  wide = false,
}: ContainerProps) {
  return <Tag className={cn(styles.root, wide && styles.wide, className)}>{children}</Tag>
}
