import { defaultHome, getHomeContent, getSiteSettings } from '@/entities/settings/api/getSettings'
import { mapHomeHowSteps, pickHomeText } from '@/entities/settings/lib/mapHomeContent'
import { buildPricingNotes } from '@/shared/config/pricing'
import { Container } from '@/shared/ui/Container'
import { HowItWorks } from '@/widgets/how-it-works'
import { LeadSection } from '@/widgets/lead-section'

import styles from './AboutPage.module.css'

export async function AboutPage() {
  const [home, settings] = await Promise.all([getHomeContent(), getSiteSettings()])

  return (
    <>
      <div className={styles.intro}>
        <Container>
          <h1>О нас</h1>
          <p className={styles.lead}>
            {pickHomeText(home.about?.text, defaultHome.about.text)}
          </p>
          <div className={styles.points}>
            <div>
              <h2>{pickHomeText(home.about?.title, defaultHome.about.title)}</h2>
              <p>
                Честная оценка до начала работ, аккуратность на объекте и понятные сроки. Если задача
                сложнее «мужа на час» – скажем сразу и предложим решение.
              </p>
            </div>
            <div>
              <h2>Зона выезда</h2>
              <p>{settings.serviceArea || 'Уточняйте при заявке.'}</p>
              <h2>Минимальная стоимость</h2>
              <p>{buildPricingNotes(settings.minOrderPrice).pricingTermsNote}</p>
              <h2>Режим работы</h2>
              <p>{settings.workHours || 'Пн–Вс 8:00–22:00'}</p>
            </div>
          </div>
        </Container>
      </div>
      <HowItWorks
        title={pickHomeText(home.how?.title, defaultHome.how.title)}
        steps={mapHomeHowSteps(home.how?.steps)}
      />
      <LeadSection sourcePage="/about" />
    </>
  )
}
