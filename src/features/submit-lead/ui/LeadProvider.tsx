'use client'

import dynamic from 'next/dynamic'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { MIN_VISIT_MINSK_BYN } from '@/shared/config/pricing'

const LeadModal = dynamic(
  () => import('./LeadModal').then((mod) => ({ default: mod.LeadModal })),
  { ssr: false },
)

type LeadContextValue = {
  openLead: (opts?: {
    serviceId?: string
    serviceTitle?: string
    sourcePage?: string
  }) => void
  minOrderPrice: number
}

const LeadContext = createContext<LeadContextValue | null>(null)

export function LeadProvider({
  children,
  minOrderPrice = MIN_VISIT_MINSK_BYN,
}: {
  children: ReactNode
  minOrderPrice?: number
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [serviceId, setServiceId] = useState<string | undefined>()
  const [serviceTitle, setServiceTitle] = useState<string | undefined>()
  const [sourcePage, setSourcePage] = useState('/')

  const openLead = useCallback(
    (opts?: { serviceId?: string; serviceTitle?: string; sourcePage?: string }) => {
      setServiceId(opts?.serviceId)
      setServiceTitle(opts?.serviceTitle)
      setSourcePage(
        opts?.sourcePage ||
          (typeof window !== 'undefined' ? window.location.pathname : '/'),
      )
      setMounted(true)
      setOpen(true)
    },
    [],
  )

  const value = useMemo(() => ({ openLead, minOrderPrice }), [openLead, minOrderPrice])

  return (
    <LeadContext.Provider value={value}>
      {children}
      {mounted ? (
        <LeadModal
          open={open}
          onClose={() => setOpen(false)}
          serviceId={serviceId}
          serviceTitle={serviceTitle}
          sourcePage={sourcePage}
        />
      ) : null}
    </LeadContext.Provider>
  )
}

export function useLeadModal() {
  const ctx = useContext(LeadContext)
  if (!ctx) {
    throw new Error('useLeadModal must be used within LeadProvider')
  }
  return ctx
}
