'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'

import type { AnnouncementItem } from '@/entities/announcement/api/getAnnouncements'
import { Container } from '@/shared/ui/Container'

import styles from './AnnouncementBar.module.css'

const storageKey = (id: string | number) => `announcement-dismissed:${id}`

function subscribeAnnouncements(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  return () => window.removeEventListener('storage', onStoreChange)
}

function shouldShow(announcement: AnnouncementItem): boolean {
  try {
    if (announcement.dismissible && localStorage.getItem(storageKey(announcement.id))) return false
  } catch {
    /* private mode */
  }
  return true
}

type AnnouncementBarProps = {
  announcement: AnnouncementItem
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false)
  const storedVisible = useSyncExternalStore(
    subscribeAnnouncements,
    () => shouldShow(announcement),
    () => false,
  )
  const visible = storedVisible && !dismissed

  const dismiss = () => {
    try {
      localStorage.setItem(storageKey(announcement.id), '1')
    } catch {
      /* private mode */
    }
    setDismissed(true)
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