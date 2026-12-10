import { Container } from '@/shared/ui/Container'

import styles from './TopBar.module.css'

type TopBarProps = {
  badge?: string | null
  promo?: string | null
}

/** Promo-only strip – phone and CTA live in the main header to avoid duplication */
export function TopBar({
  badge = 'Сегодня',
  promo = 'Мастер на дом · цена до старта работ',
}: TopBarProps) {
  return (
    <div className={styles.root}>
      <Container className={styles.inner}>
        <p className={styles.promo}>
          {badge ? <span className={styles.badge}>{badge}</span> : null}
          <span className={styles.promoText}>{promo}</span>
        </p>
      </Container>
    </div>
  )
}
