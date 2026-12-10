'use client'

import { useEffect, useId, useLayoutEffect, useState, type ReactNode } from 'react'

import { lockBodyScroll } from '@/shared/lib/lock-body-scroll'

import styles from './Modal.module.css'

const EXIT_MS = 240

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  lead?: string
  children: ReactNode
}

export function Modal({ open, onClose, title, lead, children }: ModalProps) {
  const titleId = useId()
  const [mounted, setMounted] = useState(open)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => {
        setMounted(true)
        setExiting(false)
      })
      return () => cancelAnimationFrame(frame)
    }
    if (!mounted) return

    let timer = 0
    const frame = requestAnimationFrame(() => {
      setExiting(true)
      timer = window.setTimeout(() => {
        setMounted(false)
        setExiting(false)
      }, EXIT_MS)
    })

    return () => {
      cancelAnimationFrame(frame)
      if (timer) window.clearTimeout(timer)
    }
  }, [open, mounted])

  useLayoutEffect(() => {
    if (!mounted) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKey)
    const unlock = lockBodyScroll()

    return () => {
      document.removeEventListener('keydown', onKey)
      unlock()
    }
  }, [mounted, onClose])

  if (!mounted) return null

  return (
    <div
      className={styles.backdrop}
      data-exiting={exiting || undefined}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={styles.dialog}
        data-exiting={exiting || undefined}
        data-scroll-lock-scrollable
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.head}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>
        {lead ? <p className={styles.lead}>{lead}</p> : null}
        {children}
      </div>
    </div>
  )
}
