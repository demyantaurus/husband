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
      <div className={styles.row}>
        <input
          id={id}
          type="checkbox"
          className={styles.checkbox}
          aria-invalid={Boolean(error)}
          {...registration}
        />
        <label className={styles.label} htmlFor={id}>
          <span className={styles.text}>
            Ознакомлен(а) с{' '}
            <Link
              href="/offer"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
            >
              публичным договором
            </Link>{' '}
            и{' '}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
            >
              политикой конфиденциальности
            </Link>
          </span>
        </label>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
