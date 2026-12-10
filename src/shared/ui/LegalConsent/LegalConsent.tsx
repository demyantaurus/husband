'use client'

import Link from 'next/link'
import type { UseFormRegisterReturn } from 'react-hook-form'

import styles from './LegalConsent.module.css'

type LegalConsentProps = {
  registration: UseFormRegisterReturn
  error?: string
  id?: string
}

export function LegalConsent({
  registration,
  error,
  id = 'legal-consent',
}: LegalConsentProps) {
  return (
    <div className={styles.root}>
      <label className={styles.label} htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          className={styles.checkbox}
          aria-invalid={Boolean(error)}
          {...registration}
        />
        <span className={styles.text}>
          Ознакомлен(а) с{' '}
          <Link href="/offer" target="_blank" rel="noopener noreferrer">
            публичным договором
          </Link>{' '}
          и{' '}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer">
            политикой конфиденциальности
          </Link>
        </span>
      </label>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
