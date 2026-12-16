'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/** First path already covered by gtag('config', …, { send_page_view: true }). */
let initialPath: string | undefined

function GaPageViewsInner({ measurementId }: { measurementId: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!measurementId) return

    const query = searchParams?.toString()
    const pagePath = query ? `${pathname}?${query}` : pathname

    if (initialPath === undefined) {
      initialPath = pagePath
      return
    }
    if (initialPath === pagePath) return
    initialPath = pagePath

    const send = () => {
      if (typeof window.gtag !== 'function') return false
      window.gtag('event', 'page_view', {
        page_path: pagePath,
        page_location: window.location.href,
        page_title: document.title,
        send_to: measurementId,
      })
      return true
    }

    if (send()) return
    const id = window.setInterval(() => {
      if (send()) window.clearInterval(id)
    }, 200)
    return () => window.clearInterval(id)
  }, [measurementId, pathname, searchParams])

  return null
}

/** Tracks App Router client navigations for GA4. */
export function GaPageViews({ measurementId }: { measurementId: string }) {
  return (
    <Suspense fallback={null}>
      <GaPageViewsInner measurementId={measurementId} />
    </Suspense>
  )
}
