import { formatReviewCount } from '@/entities/review/lib/reviewStats'
import { buildPricingNotes } from '@/shared/config/pricing'
import { Container } from '@/shared/ui/Container'

import styles from './TrustStrip.module.css'

type TrustStripProps = {
  rating?: number | null
  reviewCount?: number | null
  workHours?: string | null
  serviceArea?: string | null
  minOrderPrice?: number | null
}

function Mark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <svg viewBox="0 0 20 20" width="14" height="14">
        <path
          d="M4.5 10.2 8.2 13.8 15.5 6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/** Короткая география для узкой колонки (без условий про цену). */
function shortServiceArea(value?: string | null): string {
  if (!value) return 'Минск и Минский район'
  const firstSentence = value.split(/(?<=\.)\s+/)[0]?.trim() || value.trim()
  if (/\d+\s*руб|минимальн/i.test(firstSentence)) {
    return 'Минск и Минский район'
  }
  return firstSentence
    .replace(/\bр-н\.?/gi, 'район')
    .replace(/\s+/g, ' ')
    .trim()
}

export function TrustStrip({ rating, reviewCount, workHours, serviceArea, minOrderPrice }: TrustStripProps) {
  const items = [
    rating && reviewCount
      ? {
          label: 'Оценка',
          value: `${rating.toFixed(1)} · ${formatReviewCount(reviewCount)}`,
        }
      : { label: 'Оценка', value: 'По отзывам' },
    { label: 'Мин. выезд', value: buildPricingNotes(minOrderPrice).minVisitNoteShort },
    { label: 'Режим', value: workHours || 'Пн–Вс 8:00–22:00' },
    { label: 'Зона', value: shortServiceArea(serviceArea) },
  ]

  return (
    <section className={styles.root} aria-label="Преимущества">
      <Container>
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.label} className={styles.item}>
              <Mark />
              <div className={styles.copy}>
                <span className={styles.label}>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
