import { Section } from '@/shared/ui/Section'

import { FaqItem } from './FaqItem'
import styles from './FaqList.module.css'

export type FaqItem = {
  id: string | number
  question: string
  answer: string
}

type FaqListProps = {
  items: FaqItem[]
  title?: string
  lead?: string
}

export function FaqList({
  items,
  title = 'Частые вопросы',
  lead = 'Цена, сроки выезда и гарантия – коротко.',
}: FaqListProps) {
  if (items.length === 0) return null

  return (
    <Section id="faq" title={title} lead={lead} tone="muted" fullWidth>
      <div className={styles.list}>
        {items.map((item, index) => (
          <FaqItem
            key={item.id}
            question={item.question}
            answer={item.answer}
            defaultOpen={index === 0}
          />
        ))}
      </div>
    </Section>
  )
}
