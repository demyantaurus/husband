'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  disablePush,
  enablePush,
  PUSH_CHANGE_EVENT,
  type PushState,
  readPushState,
} from '../lib/client'

export function usePush() {
  const [state, setState] = useState<PushState>('loading')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const refresh = () => {
      readPushState().then((next) => {
        if (!cancelled) setState(next)
      })
    }
    refresh()
    window.addEventListener(PUSH_CHANGE_EVENT, refresh)
    window.addEventListener('focus', refresh)
    return () => {
      cancelled = true
      window.removeEventListener(PUSH_CHANGE_EVENT, refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const enable = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      setState(await enablePush())
    } catch (cause) {
      setError(
        cause instanceof DOMException && cause.name === 'AbortError' && navigator.onLine
          ? 'Этот браузер не смог подключить уведомления. Установите приложение на главный экран или попробуйте другой браузер.'
          : 'Не удалось включить уведомления. Проверьте интернет и попробуйте ещё раз.',
      )
    } finally {
      setBusy(false)
    }
  }, [])

  const disable = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      await disablePush()
      setState('off')
    } catch {
      setError('Не удалось выключить уведомления. Попробуйте ещё раз.')
    } finally {
      setBusy(false)
    }
  }, [])

  return { state, busy, error, enable, disable }
}
