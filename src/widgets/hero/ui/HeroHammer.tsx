'use client'

import dynamic from 'next/dynamic'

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
  return <HammerNail {...props} />
}
