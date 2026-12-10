import { Section } from '@/shared/ui/Section'

import styles from './HowItWorks.module.css'

type Step = {
  title: string
  text: string
}

type HowItWorksProps = {
  title?: string | null
  lead?: string | null
  steps?: Step[] | null
}

function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7.2 3.6h3.1l1.2 4.2-1.9 1.1a12.8 12.8 0 0 0 5.5 5.5l1.1-1.9 4.2 1.2v3.1c0 .9-.7 1.6-1.6 1.6C10.4 18.4 5.6 13.6 5.6 7.2c0-.9.7-1.6 1.6-1.6Z"
      />
    </svg>
  )
}

function IconChat() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v7A2.5 2.5 0 0 1 16.5 15H10l-3.8 3.2c-.7.6-1.7.1-1.7-.8V5.5Z"
      />
      <circle cx="9" cy="9" r="1.1" fill="#FEE600" />
      <circle cx="12" cy="9" r="1.1" fill="#FEE600" />
      <circle cx="15" cy="9" r="1.1" fill="#FEE600" />
    </svg>
  )
}

function IconVan() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 8.5h11.5V15H3V8.5Zm11.5 0H18l2.5 3.2V15h-6V8.5ZM6.2 17.2a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Zm10.1 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z"
      />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 12.5 10 17l8.5-9"
      />
    </svg>
  )
}

const STEP_ICONS = [<IconPhone key="p" />, <IconChat key="c" />, <IconVan key="v" />, <IconCheck key="k" />]

export function HowItWorks({
  title = 'Как проходит выезд',
  lead = 'Короткий понятный процесс без сюрпризов по цене.',
  steps = [
    { title: 'Заявка', text: 'Оставьте телефон или опишите задачу на сайте.' },
    { title: 'Уточнение', text: 'Согласуем объём, материалы и цену до старта.' },
    { title: 'Выезд', text: 'Мастер приедет в согласованное окно.' },
    { title: 'Результат', text: 'Сделаем работу, проверим и уберём за собой.' },
  ],
}: HowItWorksProps) {
  const list = steps?.filter((s) => s.title && s.text) ?? []

  return (
    <Section id="how" title={title || 'Как проходит выезд'} lead={lead || undefined} tone="muted">
      <ol className={styles.rail}>
        {list.map((step, index) => (
          <li key={`${step.title}-${index}`} className={styles.step} data-step={index + 1}>
            <div className={styles.marker}>
              <span className={styles.icon}>{STEP_ICONS[index] ?? null}</span>
              <span className={styles.index} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <div className={styles.copy}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
