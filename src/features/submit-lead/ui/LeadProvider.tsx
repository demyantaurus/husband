'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { LeadModal } from './LeadModal'

type LeadContextValue = {
  openLead: (opts?: {
    serviceId?: string
    serviceTitle?: string
    sourcePage?: string
  }) => void
}

const LeadContext = createContext<LeadContextValue | null>(null)

export function LeadProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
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
      setOpen(true)
    },
    [],
  )

  const value = useMemo(() => ({ openLead }), [openLead])

  return (
    <LeadContext.Provider value={value}>
      {children}
      <LeadModal
        open={open}
        onClose={() => setOpen(false)}
        serviceId={serviceId}
        serviceTitle={serviceTitle}
        sourcePage={sourcePage}
      />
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
