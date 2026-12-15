'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'

import type { AnnouncementItem } from '@/entities/announcement/api/getAnnouncements'
import { Container } from '@/shared/ui/Container'

import styles from './AnnouncementBar.module.css'

const storageKey = (id: string | number) => `announcement-dismissed:${id}`

const DISMISS_EVENT = 'husband:announcement-dismiss'

function subscribeDismiss(onChange: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(DISMISS_EVENT, onChange)
  return () => window.removeEventListener(DISMISS_EVENT, onChange)
}

function isDismissedInStorage(announcement: AnnouncementItem): boolean {
  if (!announcement.dismissible) return false
  try {
    return Boolean(localStorage.getItem(storageKey(announcement.id)))
  } catch {
    return false
  }
}

type AnnouncementBarProps = {
  announcement: AnnouncementItem
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const visible = useSyncExternalStore(
    subscribeDismiss,
    () => !isDismissedInStorage(announcement),
    () => !announcement.dismissible,
  )

  const dismiss = () => {
    try {
      localStorage.setItem(storageKey(announcement.id), '1')
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event(DISMISS_EVENT))
  }

  if (!visible) return null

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