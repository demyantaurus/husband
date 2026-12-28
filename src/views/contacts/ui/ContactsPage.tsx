import { getSiteSettings } from '@/entities/settings/api/getSettings'
import { buildContactRows } from '@/entities/settings/lib/buildContactRows'
import { buildPricingNotes } from '@/shared/config/pricing'
import { Container } from '@/shared/ui/Container'
import { LeadSection } from '@/widgets/lead-section'

import styles from './ContactsPage.module.css'

export async function ContactsPage() {
  const settings = await getSiteSettings()
  const contactRows = buildContactRows(settings)

  return (
    <>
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
      <LeadSection sourcePage="/contacts" title="Или оставьте заявку на сайте" />
    </>
  )
}
