'use client'

import { useId, useState } from 'react'

import styles from './FaqList.module.css'

type FaqItemProps = {
  question: string
  answer: string
  defaultOpen?: boolean
}

export function FaqItem({ question, answer, defaultOpen = false }: FaqItemProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()
  const buttonId = useId()

  return (
    <div className={styles.item} data-open={open ? 'true' : 'false'}>
      <button
        id={buttonId}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.question}>{question}</span>
        <span className={styles.icon} aria-hidden="true" />
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={styles.answer}
        inert={!open ? true : undefined}
      >
        <div className={styles.answerInner}>
          <p>{answer}</p>
        </div>
      </div>
    </div>
  )
}
