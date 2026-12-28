'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'

import type { AnnouncementItem } from '@/entities/announcement/api/getAnnouncements'
import { Container } from '@/shared/ui/Container'

import styles from './AnnouncementBar.module.css'

const storageKey = (id: string | number) => `announcement-dismissed:${id}`

type AnnouncementBarProps = {
  announcement: AnnouncementItem
}

function subscribeDismissed(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  return () => window.removeEventListener('storage', onStoreChange)
}

function isDismissedInStorage(announcement: AnnouncementItem): boolean {
  if (!announcement.dismissible) return false
  try {
    return Boolean(localStorage.getItem(storageKey(announcement.id)))
  } catch {
    return false
  }
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const storedDismissed = useSyncExternalStore(
    subscribeDismissed,
    () => isDismissedInStorage(announcement),
    () => true,
  )
  const [dismissedNow, setDismissedNow] = useState(false)

  const dismiss = () => {
    try {
      localStorage.setItem(storageKey(announcement.id), '1')
    } catch {
      /* private mode */
    }
    setDismissedNow(true)
  }

  if (storedDismissed || dismissedNow) return null

  const link = announcement.linkHref?.trim()
  const isExternal = Boolean(link && /^https?:\/\//i.test(link))

  return (
    <div
      className={styles.root}
      data-tone={announcement.tone}
      role="region"
      aria-label="Сообщение"
    >
      <Container className={styles.inner}>
        <p className={styles.message}>
          {announcement.badge ? <span className={styles.badge}>{announcement.badge}</span> : null}
          <span className={styles.text}>{announcement.message}</span>
          {link ? (
            isExternal ? (
              <a className={styles.link} href={link} target="_blank" rel="noopener noreferrer">
                {announcement.linkLabel || 'Подробнее'}
              </a>
            ) : (
              <Link className={styles.link} href={link}>
                {announcement.linkLabel || 'Подробнее'}
              </Link>
            )
          ) : null}
        </p>
        {announcement.dismissible ? (
          <button type="button" className={styles.close} onClick={dismiss} aria-label="Закрыть">
            ×
          </button>
        ) : null}
      </Container>
    </div>
  )
}
