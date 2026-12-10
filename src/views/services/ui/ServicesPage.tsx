import { getServices } from '@/entities/service/api/getServices'
import { mapServiceCard } from '@/entities/service/lib/mapService'
import { Container } from '@/shared/ui/Container'
import { MinVisitNote } from '@/shared/ui/MinVisitNote'
import { LeadSection } from '@/widgets/lead-section'
import { ServicesGrid } from '@/widgets/services-grid'

import styles from './ServicesPage.module.css'

export async function ServicesPage() {
  const services = await getServices()

  return (
    <>
      <div className={styles.intro}>
        <Container>
          <h1>Услуги</h1>
          <p>Выездной мастер: сантехника, электрика, мебель и мелкий бытовой ремонт.</p>
          <MinVisitNote />
        </Container>
      </div>
      <ServicesGrid
        services={services.map(mapServiceCard)}
        title="Каталог"
        lead="Выберите задачу или оставьте заявку – подскажем, что нужно для работы."
        id="catalog"
      />
      <LeadSection sourcePage="/services" />
    </>
  )
}
