import { getMinOrder } from '@/shared/api/minOrder'
import { buildPricingNotes } from '@/shared/config/pricing'

import styles from './MinVisitNote.module.css'

type MinVisitNoteProps = {
  className?: string
}

export async function MinVisitNote({ className }: MinVisitNoteProps) {
  const { pricingTermsNote } = buildPricingNotes(await getMinOrder())
  return (
    <p className={[styles.note, className].filter(Boolean).join(' ')}>{pricingTermsNote}</p>
  )
}
