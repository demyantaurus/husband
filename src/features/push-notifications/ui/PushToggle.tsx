'use client'

import { useState } from 'react'

import { usePush } from '../model/usePush'

import styles from './PushNotifications.module.css'

export function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0" />
    </svg>
  )
}

export function PushToggle() {
  const { state, busy, error, enable, disable } = usePush()
  const [hint, setHint] = useState(false)

  if (state === 'loading' || state === 'unsupported') return null

  const on = state === 'on'
  const blocked = state === 'denied' || state === 'ios-install'
  const message =
    error ||
    (hint && state === 'denied'
      ? 'Уведомления запрещены. Разрешите их для этого сайта в настройках браузера.'
      : hint && state === 'ios-install'
        ? 'На iPhone и iPad уведомления работают в приложении: нажмите «Поделиться» → «На экран „Домой“» и откройте сайт с иконки.'
        : null)

  return (
    <div className={styles.toggle}>
      <button
        type="button"
        className={styles.toggleButton}
        role={blocked ? undefined : 'switch'}
        aria-checked={blocked ? undefined : on}
        aria-expanded={blocked ? hint : undefined}
        disabled={busy}
        onClick={() => {
          if (blocked) setHint((value) => !value)
          else if (on) void disable()
          else void enable()
        }}
      >
        <BellIcon />
        <span className={styles.toggleLabel}>
          {on ? 'Уведомления включены' : 'Уведомления об акциях'}
        </span>
        {blocked ? null : <span className={styles.switch} data-on={on || undefined} aria-hidden="true" />}
      </button>
      {message ? (
        <p className={styles.message} role="status">
          {message}
        </p>
      ) : null}
    </div>
  )
}
