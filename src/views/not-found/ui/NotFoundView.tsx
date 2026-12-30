import Link from 'next/link'

import { OpenLeadButton } from '@/features/submit-lead'
import { mainNav } from '@/shared/config/navigation'
import { Container } from '@/shared/ui/Container'

import styles from './NotFoundView.module.css'

type NotFoundViewProps = {
  phone?: string | null
  phoneHref?: string | null
}

export function NotFoundView({ phone, phoneHref }: NotFoundViewProps) {
  return (
    <div className={styles.root}>
      <Container className={styles.box}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1>Такой страницы нет</h1>
        <p className={styles.lead}>
          Ссылка могла устареть или адрес набран с ошибкой. Можно вернуться к услугам, посмотреть
          цены или сразу вызвать мастера.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            На главную
          </Link>
          <Link href="/services" className={styles.secondary}>
            Смотреть услуги
          </Link>
          <OpenLeadButton sourcePage="/404" variant="secondary" className={styles.leadBtn}>
            Оставить заявку
          </OpenLeadButton>
        </div>
        {phone && phoneHref ? (
          <p className={styles.phone}>
            Или позвоните:{' '}
            <a href={`tel:${phoneHref}`}>{phone}</a>
          </p>
        ) : null}
        <nav className={styles.nav} aria-label="Разделы сайта">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
    </div>
  )
}
