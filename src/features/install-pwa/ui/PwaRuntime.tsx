'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'

import { syncPush } from '@/features/push-notifications/lib/client'

import styles from './PwaRuntime.module.css'

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

function loadedAssets(): string[] {
  return performance
    .getEntriesByType('resource')
    .map((entry) => new URL(entry.name, window.location.href))
    .filter((url) => url.origin === window.location.origin && url.pathname.startsWith('/_next/static/'))
    .map((url) => `${url.pathname}${url.search}`)
}

export function PwaRuntime() {
  const pathname = usePathname()
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  )

  useEffect(() => {
    const pushTimer = window.setTimeout(() => void syncPush(), 2500)
    return () => window.clearTimeout(pushTimer)
  }, [])

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return

    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        const registration = await navigator.serviceWorker.ready
        if (cancelled || !navigator.onLine) return
        registration.active?.postMessage({
          type: 'cache-page',
          path: pathname,
          resources: loadedAssets(),
        })
      } catch {
        /* offline support is optional */
      }
    }, 2500)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [pathname])

  if (online) return null

  return (
    <p className={styles.offline} role="status">
      Нет интернета. Показана сохранённая версия страницы.
    </p>
  )
}
