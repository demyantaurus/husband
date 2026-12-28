'use client'

import { useCallback, useEffect, useState } from 'react'

import { getFormChallenge } from '@/shared/lib/anti-bot'

/** Loads / refreshes the signed anti-bot token for public forms. */
export function useAntiBot() {
  const [token, setToken] = useState('')

  const refresh = useCallback(async () => {
    try {
      const next = await getFormChallenge()
      setToken(next)
      return next
    } catch {
      setToken('')
      return ''
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    getFormChallenge()
      .then((next) => {
        if (!cancelled) setToken(next)
      })
      .catch(() => {
        if (!cancelled) setToken('')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const take = useCallback(async () => token || refresh(), [token, refresh])

  return { ready: Boolean(token), take, refresh }
}
