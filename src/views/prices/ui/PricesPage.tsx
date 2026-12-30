import { Suspense } from 'react'
import Link from 'next/link'

import { getServices } from '@/entities/service/api/getServices'
import { formatPriceFrom } from '@/shared/lib/format'
import { buildServiceListSchema } from '@/shared/lib/seo-schema'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { MinVisitNote } from '@/shared/ui/MinVisitNote'
import { LeadSectionSkeleton, PriceRowsSkeleton } from '@/shared/ui/PageSkeleton'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { Skeleton } from '@/shared/ui/Skeleton'
import { LeadSection } from '@/widgets/lead-section'

import styles from './PricesPage.module.css'

const ABOVE_FOLD_PRICES = 8

async function PricesSchema() {
  const services = await getServices()
  if (services.length === 0) return null

  return (
    <JsonLd
      data={buildServiceListSchema(
        services.map((service) => ({
          name: service.title,
          path: `/services/${service.slug}`,
          priceFrom: service.priceFrom,
        })),
      )}
    />
  )
}

function PriceTable({
  services,
}: {
  services: Array<{
    id: string | number
    title: string
    slug: string
    shortDescription: string
    priceFrom: number
  }>
}) {
  return (
    <ul className={styles.table}>
      {services.map((service) => (
        <li key={service.id} className={styles.row}>
          <div>
            <Link href={`/services/${service.slug}`}>{service.title}</Link>
            <p>{service.shortDescription}</p>
          </div>
          <strong>{formatPriceFrom(service.priceFrom)}</strong>
        </li>
      ))}
    </ul>
  )
}

async function PricesAbove() {
  const services = await getServices(ABOVE_FOLD_PRICES)

  return (
    <Container className={styles.tableWrap}>
      {services.length === 0 ? (
        <p className={styles.empty}>Прайс появится после добавления услуг в CMS.</p>
      ) : (
        <PriceTable services={services} />
      )}
    </Container>
  )
}

async function PricesRest() {
  const services = await getServices()
  const rest = services.slice(ABOVE_FOLD_PRICES)
  if (rest.length === 0) return null

  return (
    <Container className={styles.tableWrap}>
      <PriceTable services={rest} />
    </Container>
  )
}

export function PricesPage() {
  return (
    <>
      <Suspense fallback={null}>
        <PricesSchema />
      </Suspense>
      <div className={styles.intro}>
        <Container>
          <h1>Цены</h1>
          <p>
            Цены «от» — ориентир по виду работ. Точную сумму согласуем до
            выезда — без скрытых доплат по ходу работы.
          </p>
          <Suspense fallback={<Skeleton className={styles.noteSkeleton} variant="line" />}>
            <MinVisitNote className={styles.minNote} />
          </Suspense>
          <ShareButtons
            path="/prices"
            title="Цены на услуги мастера на час"
            text="Цены «от» — ориентир по виду работ. Точную сумму согласуем до выезда."
            className={styles.share}
          />
        </Container>
      </div>
      <Suspense fallback={<PriceRowsSkeleton count={ABOVE_FOLD_PRICES} />}>
        <PricesAbove />
      </Suspense>
      <Suspense fallback={null}>
        <PricesRest />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage="/prices" title="Нужен расчёт под вашу задачу?" />
      </Suspense>
    </>
  )
}
