import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import styles from './Button.module.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({
  children,
  className,
  variant = 'primary',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={cn(styles.root, styles[variant], className)} {...rest}>
      {children}
    </button>
  )
}
