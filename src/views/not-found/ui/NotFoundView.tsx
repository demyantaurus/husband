import Link from 'next/link'

import { Container } from '@/shared/ui/Container'
import { OpenLeadButton } from '@/features/submit-lead'

import styles from './NotFoundView.module.css'

export function NotFoundView() {
  return (
    <div className={styles.root}>
      <Container className={styles.box}>
        <p className={styles.code}>404</p>
        <h1>Страница не найдена</h1>
        <p>Возможно, ссылка устарела. Вернитесь на главную или оставьте заявку.</p>
        <div className={styles.actions}>
          <Link href="/" className={styles.link}>
            На главную
          </Link>
          <OpenLeadButton sourcePage="/404">Оставить заявку</OpenLeadButton>
        </div>
      </Container>
    </div>
  )
}
