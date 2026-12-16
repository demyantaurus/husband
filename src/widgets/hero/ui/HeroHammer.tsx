'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const HammerNail = dynamic(
  () => import('@/shared/ui/HammerNail').then((mod) => ({ default: mod.HammerNail })),
  {
    ssr: false,
    loading: () => (
      <span aria-hidden="true" style={{ display: 'block', width: 72, height: 56 }} />
    ),
  },
)

type HeroHammerProps = {
  className?: string
  enabled?: boolean
  discountPercent?: number
  hitsRequired?: number
}

export function HeroHammer(props: HeroHammerProps) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (props.enabled === false) return

    const run = () => setReady(true)

    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 3200 })
      return () => cancelIdleCallback(id)
    }

    const timer = setTimeout(run, 1800)
    return () => clearTimeout(timer)
  }, [props.enabled])

  if (!props.enabled) {
    return null
  }

  if (!ready) {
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
