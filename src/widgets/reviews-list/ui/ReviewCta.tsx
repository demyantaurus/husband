'use client'

import { useState } from 'react'

import { ReviewForm } from '@/features/submit-review'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'

import styles from './ReviewsList.module.css'

type ReviewCtaProps = {
  sourcePage?: string
  buttonLabel?: string
  modalLead?: string
}

export function ReviewCta({
  sourcePage = '/reviews',
  buttonLabel = 'Написать отзыв',
  modalLead = 'Расскажите, как прошёл выезд. Опубликуем после проверки.',
}: ReviewCtaProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className={styles.cta}>
      <Button type="button" onClick={() => setOpen(true)}>
        {buttonLabel}
      </Button>
      <p className={styles.ctaNote}>
        Принимаем отзывы только по номеру, с которого уже оставляли заявку.
      </p>

      <Modal open={open} onClose={() => setOpen(false)} title="Оставить отзыв" lead={modalLead}>
        <ReviewForm sourcePage={sourcePage} />
      </Modal>
    </div>
  )
}
