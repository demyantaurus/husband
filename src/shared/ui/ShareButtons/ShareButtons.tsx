'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useId, useState, useSyncExternalStore } from 'react'

import { siteConfig } from '@/shared/config/site'
import { cn } from '@/shared/lib/cn'
import {
  buildSharePayload,
  pageShareUrl,
  SHARE_NETWORKS,
  shareNetworkHref,
  type ShareNetwork,
} from '@/shared/lib/share'

import styles from './ShareButtons.module.css'

type ShareButtonsProps = {
  path?: string
  title?: string
  text?: string | null
  tone?: 'light' | 'dark'
  align?: 'start' | 'end'
  compact?: boolean
  className?: string
}

function subscribeNoop() {
  return () => {}
}

function canNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

function ShareIcon({ network }: { network: ShareNetwork | 'copy' | 'native' }) {
  if (network === 'telegram') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M20.7 4.3 3.9 10.8c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 1.7 5.1c.2.6.1.8.7.8.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.6-1.5Zm-2.5 3.3-8.3 7.5-.3 3.4-1.5-4.7 10.1-6.2Z"
        />
      </svg>
    )
  }

  if (network === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 3.2A8.7 8.7 0 0 0 4.4 16.3L3.2 20.8l4.6-1.2A8.7 8.7 0 1 0 12 3.2Zm0 15.8c-1.4 0-2.7-.4-3.8-1l-.3-.2-2.7.7.7-2.6-.2-.3A7.1 7.1 0 1 1 12 19Zm3.9-5.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.1-.3.2-.5.1a5.8 5.8 0 0 1-2.9-2.5c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.5 3.9 3.4 1.5.6 1.8.5 2.1.5.3 0 1.3-.5 1.5-1.1.2-.5.2-1 .1-1.1 0-.1-.2-.2-.4-.3Z"
        />
      </svg>
    )
  }

  if (network === 'viber') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M11.4 2.2c-3.7.1-6.7 1.3-8.2 3.5C1.8 7.7 1.5 10.2 1.6 12.8c.1 2.7.6 5 2.2 6.6 1.5 1.5 3.6 1.9 6.2 2v2.3c0 .5.3.8.7.8.2 0 .4-.1.6-.3l2.7-2.8c3.3.2 5.8-.4 6.3-.6 1.3-.4 4.4-1.4 5-5.8.6-4.6-.2-7.4-.2-7.4S23.7 2.4 15.3 2.2c-.9 0-2.2 0-3.9 0Zm.2 1.7c1.5 0 2.7 0 3.6.1 6.7.2 7.4 4.2 7.4 4.2s.7 2.5.2 6.4c-.5 3.6-3.1 4.4-4.1 4.7-.3.1-2.5.6-5.3.4l-2.5 2.6-.1-3.4c-2.3-.1-4.1-.4-5.3-1.6-1.2-1.2-1.6-3.1-1.7-5.4-.1-2.3.2-4.4 1.4-5.8 1.2-1.5 3.6-2.2 6.4-2.2Zm.3 2.1c-.4 0-.7.3-.7.7v.1c0 .4.3.7.7.7 2 .1 3.6 1.7 3.7 3.7 0 .4.3.7.7.7h.1c.4 0 .7-.3.7-.7 0-2.8-2.3-5.1-5.1-5.2Zm-.1 2.2c-.4 0-.7.3-.7.7v.1c0 .4.3.7.7.7.8 0 1.5.7 1.5 1.5 0 .4.3.7.7.7h.1c.4 0 .7-.3.7-.7 0-1.6-1.3-2.9-2.9-3Zm4.3 1.5c-.4.1-.6.5-.5.9.2.8.1 1.4-.3 1.9-.2.3-.2.7 0 1l.8 1c.3.3.7.3 1 0 1-.9 1.3-2.3.9-3.8-.1-.4-.5-.6-.9-.5Zm-5.6.4c-.4-.1-.8.1-.9.5-.5 1.4-.2 2.8.7 3.8.3.3.7.3 1 0l.8-.9c.3-.3.3-.7 0-1-.4-.4-.5-1-.3-1.6.1-.4-.1-.8-.5-.9Z"
        />
      </svg>
    )
  }

  if (network === 'vk') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M13.2 17.5h1.5s.5 0 .7-.3c.2-.2.2-.7.2-.7s0-2.1.9-2.4c.9-.3 2.1 1.9 3.3 2.8.9.6 1.6.5 1.6.5l3.3-.1s1.7-.1.9-1.5c-.1-.1-.5-1.1-2.7-3.1-2.3-2.1-2-1.8.8-5.4 1.7-2.2 2.4-3.6 2.2-4.2-.2-.5-1.4-.4-1.4-.4h-3.7s-.3 0-.5.2c-.2.2-.3.6-.3.6s-.6 1.6-1.4 2.9c-1.7 2.8-2.3 3-2.6 2.8-.6-.4-.5-1.6-.5-2.5 0-2.7.4-3.8-.8-4.1-.4-.1-.7-.2-1.7-.2-1.3 0-2.4 0-3 .3-.4.2-.8.7-.6.7.3 0 .9.2 1.2.6.4.6.4 1.9.4 1.9s.2 3.5-.6 3.9c-.5.3-1.3-.3-2.9-3.1-.8-1.4-1.4-3-.1-3.4 0 0 .8-.1.3-.6-.3-.3-.8-.4-1.3-.4H4.6s-.7 0-1 .3c-.2.3 0 .8 0 .8s2.7 6.3 5.7 9.5c2.8 2.9 5.9 2.7 5.9 2.7Z"
        />
      </svg>
    )
  }

  if (network === 'copy') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <rect x="8" y="8" width="11" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 4v10M8.5 7.5 12 4l3.5 3.5M6 13.5V19h12v-5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    /* fallback below */
  }

  try {
    const field = document.createElement('textarea')
    field.value = value
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.left = '-9999px'
    document.body.appendChild(field)
    field.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(field)
    return ok
  } catch {
    return false
  }
}

export function ShareButtons({
  path,
  title = siteConfig.name,
  text,
  tone = 'light',
  align = 'start',
  compact = false,
  className,
}: ShareButtonsProps) {
  const pathname = usePathname()
  const statusId = useId()
  const nativeShare = useSyncExternalStore(subscribeNoop, canNativeShare, () => false)
  const sharePath = path || pathname || '/'
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const payload = buildSharePayload({
    path: sharePath,
    url: pageShareUrl(sharePath, origin || undefined),
    title,
    text,
  })

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  useEffect(() => {
    if (!copied && !copyError) return
    const timer = window.setTimeout(() => {
      setCopied(false)
      setCopyError(false)
    }, 2200)
    return () => window.clearTimeout(timer)
  }, [copied, copyError])

  const onNativeShare = async () => {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }

  const onCopy = async () => {
    const ok = await copyText(payload.url)
    setCopied(ok)
    setCopyError(!ok)
  }

  return (
    <div
      className={cn(styles.root, styles[tone], styles[align], compact && styles.compact, className)}
      role="group"
      aria-label="Поделиться"
    >
      {compact ? null : <p className={styles.label}>Поделиться</p>}
      <ul className={styles.list}>
        {nativeShare ? (
          <li>
            <button
              type="button"
              className={styles.button}
              onClick={onNativeShare}
              aria-label="Поделиться через устройство"
            >
              <ShareIcon network="native" />
            </button>
          </li>
        ) : null}
        {SHARE_NETWORKS.map((network) => (
          <li key={network.id}>
            <a
              className={styles.button}
              href={shareNetworkHref(network.id, payload)}
              target={network.id === 'viber' ? undefined : '_blank'}
              rel={network.id === 'viber' ? undefined : 'noopener noreferrer'}
              aria-label={`Поделиться в ${network.label}`}
            >
              <ShareIcon network={network.id} />
            </a>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={cn(styles.button, copied && styles.buttonCopied)}
            onClick={onCopy}
            aria-label={copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
            aria-describedby={statusId}
          >
            {copied ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M5 12.5 9.5 17 19 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <ShareIcon network="copy" />
            )}
          </button>
        </li>
      </ul>
      <p
        id={statusId}
        className={styles.status}
        aria-live="polite"
      >
        {copied
          ? 'Ссылка скопирована'
          : copyError
            ? `Не удалось скопировать. Ссылка: ${payload.url}`
            : ''}
      </p>
    </div>
  )
}
