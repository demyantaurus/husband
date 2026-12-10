'use client'

import { createPortal } from 'react-dom'

import styles from './HammerNail.module.css'

type PromoToastProps = {
  open: boolean
  code: string
  discountPercent: number
  copied: boolean
  labelId: string
  onClose: () => void
  onCopy: () => void
}

export function PromoToast({
  open,
  code,
  discountPercent,
  copied,
  labelId,
  onClose,
  onCopy,
}: PromoToastProps) {
  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className={styles.toast} role="status" aria-live="polite">
      <div className={styles.toastInner} id={`${labelId}-promo`}>
        <button
          type="button"
          className={styles.toastClose}
          aria-label="Закрыть"
          onClick={onClose}
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className={styles.toastTop}>
          <span className={styles.toastIcon} aria-hidden="true">
            ✓
          </span>
          <div className={styles.toastCopy}>
            <p className={styles.promoTitle}>Вы выбили скидку</p>
            <p className={styles.promoLead}>
              Ваш промокод готов — примените в заявке
            </p>
          </div>
          <span className={styles.discountBadge}>−{discountPercent}%</span>
        </div>

        <div className={styles.codeRow}>
          <code className={styles.codeValue}>{code}</code>
          <button type="button" className={styles.copyBtn} onClick={onCopy}>
            {copied ? 'Скопировано' : 'Копировать'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
