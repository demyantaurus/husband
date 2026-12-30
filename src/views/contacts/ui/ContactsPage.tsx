import { Suspense } from 'react'

import { getReviewStats } from '@/entities/review/api/getReviews'
import { getSiteSettings } from '@/entities/settings/api/getSettings'
import { buildContactRows } from '@/entities/settings/lib/buildContactRows'
import { buildPricingNotes } from '@/shared/config/pricing'
import {
  buildLocalBusinessSchema,
  localBusinessInputFromSettings,
} from '@/shared/lib/seo-schema'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { ContactsPageSkeleton, LeadSectionSkeleton } from '@/shared/ui/PageSkeleton'
import { LeadSection } from '@/widgets/lead-section'

import styles from './ContactsPage.module.css'

async function ContactsSchema() {
  const [settings, reviewStats] = await Promise.all([getSiteSettings(), getReviewStats()])

  return (
    <JsonLd
      data={buildLocalBusinessSchema(
        localBusinessInputFromSettings(settings, {
          average: reviewStats.average,
          count: reviewStats.count,
        }),
      )}
    />
  )
}

async function ContactsDetails() {
  const settings = await getSiteSettings()
  const contactRows = buildContactRows(settings)

  return (
    <div className={styles.intro}>
      <Container className={styles.grid}>
        <div>
          <h1>Контакты</h1>
          <p className={styles.lead}>Свяжитесь удобным способом или оставьте заявку – перезвоним.</p>
          <ul className={styles.list}>
            {contactRows.map((row) => (
              <li key={row.key}>
                <span>{row.label}</span>
                {row.href ? (
                  <a
                    href={row.href}
                    {...(row.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    {row.value}
                  </a>
                ) : (
                  <strong>{row.value}</strong>
                )}
              </li>
            ))}
            <li>
              <span>Минимальная стоимость</span>
              <strong>{buildPricingNotes(settings.minOrderPrice).pricingTermsNote}</strong>
            </li>
          </ul>
        </div>
      </Container>
    </div>
  )
}

export function ContactsPage() {
  return (
    <>
      <Suspense fallback={null}>
        <ContactsSchema />
      </Suspense>
      <Suspense fallback={<ContactsPageSkeleton />}>
        <ContactsDetails />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage="/contacts" title="Или оставьте заявку на сайте" />
      </Suspense>
    </>
  )
}
