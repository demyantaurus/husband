'use client'

import { useState } from 'react'

import { ReviewForm } from '@/features/submit-review'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'
import { Section } from '@/shared/ui/Section'

import styles from './ReviewFormSection.module.css'

type ReviewFormSectionProps = {
  sourcePage?: string
  title?: string
  lead?: string
}

export function ReviewFormSection({
  sourcePage = '/reviews',
  title = 'Оставить отзыв',
  lead = 'Расскажите, как прошёл выезд. Опубликуем после проверки.',
}: ReviewFormSectionProps) {
  const [open, setOpen] = useState(false)

  return (
    <Section id="leave-review" title={title} lead={lead} tone="muted">
      <div className={styles.cta}>
        <Button type="button" onClick={() => setOpen(true)}>
          Написать отзыв
        </Button>
        <p className={styles.note}>
          Принимаем отзывы только по номеру, с которого уже оставляли заявку.
        </p>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Оставить отзыв"
        lead="Расскажите, как прошёл выезд. Опубликуем после проверки."
      >
        <ReviewForm sourcePage={sourcePage} />
      </Modal>
    </Section>
  )
}
