import { pricingTermsNote } from '@/shared/config/pricing'

import styles from './MinVisitNote.module.css'

type MinVisitNoteProps = {
  className?: string
}

export function MinVisitNote({ className }: MinVisitNoteProps) {
  return (
    <p className={[styles.note, className].filter(Boolean).join(' ')}>{pricingTermsNote}</p>
  )
}
