import Link from 'next/link'

import type { MediaLike } from '@/shared/lib/media'
import { Section } from '@/shared/ui/Section'

import { ServicesGridList } from './ServicesGridList'
import styles from './ServicesGrid.module.css'

export type ServiceCard = {
  id: string | number
  title: string
  slug: string
  shortDescription: string
  priceFrom: number
  image?: MediaLike
  imageMobile?: MediaLike
  categoryTitle?: string | null
}

type ServicesGridProps = {
  services: ServiceCard[]
  title?: string
  lead?: string
  id?: string
  showAllLink?: boolean
  /** Home: first N on mobile, rest expandable; omit on full catalog pages. */
  mobileInitialVisible?: number
}

export function ServicesGrid({
  services,
  title = 'Что починим на выезде',
  lead = 'Выберите задачу или опишите проблему в заявке – подскажем, что нужно для работы.',
  id = 'services',
  showAllLink = false,
  mobileInitialVisible,
}: ServicesGridProps) {
  return (
    <Section id={id} title={title} lead={lead}>
      {services.length === 0 ? (
        <p className={styles.empty}>
          Услуги появятся после наполнения в кабинете администратора.
        </p>
      ) : (
        <ServicesGridList
          services={services}
          mobileInitialVisible={mobileInitialVisible}
        />
      )}
      {showAllLink ? (
        <p className={styles.all}>
          <Link href="/services">Все услуги</Link>
        </p>
      ) : null}
    </Section>
  )
}