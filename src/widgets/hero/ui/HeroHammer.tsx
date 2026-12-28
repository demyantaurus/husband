'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import { hasClaimedPromo } from '@/features/nail-promo/lib/clientStorage'

const HammerNail = dynamic(
  () => import('@/shared/ui/HammerNail').then((mod) => ({ default: mod.HammerNail })),
  { ssr: false },
)

type HeroHammerProps = {
  className?: string
  enabled?: boolean
  discountPercent?: number
  hitsRequired?: number
}

export function HeroHammer(props: HeroHammerProps) {
  const [state, setState] = useState<'idle' | 'ready' | 'hidden'>('idle')

  useEffect(() => {
    if (props.enabled === false) return

    if (hasClaimedPromo()) {
      const frame = requestAnimationFrame(() => setState('hidden'))
      return () => cancelAnimationFrame(frame)
    }

    const run = () => setState('ready')

    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 3200 })
      return () => cancelIdleCallback(id)
    }

    const timer = setTimeout(run, 1800)
    return () => clearTimeout(timer)
  }, [props.enabled])

  if (!props.enabled || state === 'hidden') {
    return <span hidden data-hammer-hidden />
  }

  if (state === 'idle') {
    return (
      <span
        aria-hidden="true"
        className={props.className}
        style={{ display: 'block', width: 72, height: 56 }}
      />
    )
  }

  return <HammerNail {...props} />
}
