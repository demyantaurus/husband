'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { Button } from '@/shared/ui/Button'

import { useLeadModal } from './LeadProvider'

type OpenLeadButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  serviceId?: string
  serviceTitle?: string
  sourcePage?: string
}

export function OpenLeadButton({
  children,
  variant = 'primary',
  serviceId,
  serviceTitle,
  sourcePage,
  onClick,
  ...rest
}: OpenLeadButtonProps) {
  const { openLead } = useLeadModal()

  return (
    <Button
      variant={variant}
      onClick={(event) => {
        openLead({ serviceId, serviceTitle, sourcePage })
        onClick?.(event)
      }}
      {...rest}
    >
      {children}
    </Button>
  )
}
