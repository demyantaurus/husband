'use client'

import { useEffect, useId, useState } from 'react'

import { isPwaMode } from '@/shared/lib/pwa'
import { Button } from '@/shared/ui/Button'

import { syncPush } from '../lib/client'
import { usePush } from '../model/usePush'

import styles from './PushNotifications.module.css'
import { BellIcon } from './PushToggle'

const DISMISSED_KEY = 'push-prompt-dismissed-at'
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000

function isSnoozed(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISSED_KEY) || 0) < SNOOZE_MS
  } catch {
    return false
  }
}

function snooze() {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()))
  } catch {
    /* storage unavailable */
  }
}

export function PushPrompt() {
  const titleId = useId()
  const { state, busy, error, enable } = usePush()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const syncTimer = window.setTimeout(() => void syncPush(), 5000)
    let promptTimer = 0

    if (!isSnoozed() && 'Notification' in window && Notification.permission === 'default') {
      const tryShow = () => {
        if (document.querySelector('[data-pwa-prompt]')) {
          promptTimer = window.setTimeout(tryShow, 4000)
          return
        }
        setVisible(true)
      }
      promptTimer = window.setTimeout(tryShow, isPwaMode() ? 3000 : 20000)
    }

    return () => {
      window.clearTimeout(syncTimer)
      window.clearTimeout(promptTimer)
    }
  }, [])

  if (!visible || state !== 'off') return null

  const dismiss = () => {
    snooze()
    setVisible(false)
  }

  return (
    <aside className={styles.prompt} aria-labelledby={titleId}>
      <button
        type="button"
        className={styles.close}
        aria-label="Закрыть предложение включить уведомления"
        onClick={dismiss}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
      <div className={styles.promptBody}>
        <span className={styles.bell}>
          <BellIcon />
        </span>
        <div>
          <h2 id={titleId} className={styles.title}>
            Не пропускайте скидки
          </h2>
          <p className={styles.text}>Включите уведомления, и мы сообщим об акциях и важных новостях.</p>
        </div>
      </div>
      {error ? (
        <p className={styles.message} role="status">
          {error}
        </p>
      ) : null}
      <Button
        className={styles.action}
        disabled={busy}
        onClick={async () => {
          await enable()
          snooze()
        }}
      >
        {busy ? 'Включаем…' : 'Включить уведомления'}
      </Button>
    </aside>
  )
}
