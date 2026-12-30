import { Suspense } from 'react'

import { getServices } from '@/entities/service/api/getServices'
import { mapServiceCard } from '@/entities/service/lib/mapService'
import { buildServiceListSchema } from '@/shared/lib/seo-schema'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { MinVisitNote } from '@/shared/ui/MinVisitNote'
import { LeadSectionSkeleton, ServicesGridSkeleton } from '@/shared/ui/PageSkeleton'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { Skeleton } from '@/shared/ui/Skeleton'
import { LeadSection } from '@/widgets/lead-section'
import { ServicesGrid } from '@/widgets/services-grid'

import styles from './ServicesPage.module.css'

const ABOVE_FOLD_SERVICES = 6

async function ServicesSchema() {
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

async function ServicesCatalogAbove() {
  const services = await getServices(ABOVE_FOLD_SERVICES)

  return (
    <ServicesGrid
      services={services.map(mapServiceCard)}
      title="Каталог"
      lead="Выберите задачу или оставьте заявку – подскажем, что нужно для работы."
      id="catalog"
    />
  )
}

async function ServicesCatalogRest() {
  const services = await getServices()
  const rest = services.slice(ABOVE_FOLD_SERVICES)
  if (rest.length === 0) return null

  return (
    <ServicesGrid
      services={rest.map(mapServiceCard)}
      title=""
      lead=""
      id="catalog-more"
    />
  )
}

export function ServicesPage() {
  return (
    <>
      <Suspense fallback={null}>
        <ServicesSchema />
      </Suspense>
      <div className={styles.intro}>
        <Container>
          <h1>Услуги</h1>
          <p>Выездной мастер: сантехника, электрика, мебель и мелкий бытовой ремонт.</p>
          <Suspense fallback={<Skeleton className={styles.noteSkeleton} variant="line" />}>
            <MinVisitNote />
          </Suspense>
          <ShareButtons
            path="/services"
            title="Услуги мастера на час в Минске"
            text="Выездной мастер: сантехника, электрика, мебель и мелкий бытовой ремонт."
            className={styles.share}
          />
        </Container>
      </div>
      <Suspense fallback={<ServicesGridSkeleton count={ABOVE_FOLD_SERVICES} />}>
        <ServicesCatalogAbove />
      </Suspense>
      <Suspense fallback={null}>
        <ServicesCatalogRest />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage="/services" />
      </Suspense>
    </>
  )
}
