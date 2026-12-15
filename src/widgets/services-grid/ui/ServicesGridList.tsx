'use client'

import { useId, useState } from 'react'

import type { ServiceCard } from './ServicesGrid'
import { ServiceGridCard } from './ServiceGridCard'
import styles from './ServicesGrid.module.css'

const MOBILE_INITIAL_VISIBLE = 6

type ServicesGridListProps = {
  services: ServiceCard[]
  /** When set and `services.length` exceeds it, extras collapse on narrow viewports. */
  mobileInitialVisible?: number
}

export function ServicesGridList({
  services,
  mobileInitialVisible,
}: ServicesGridListProps) {
  const panelId = useId()
  const threshold = mobileInitialVisible ?? MOBILE_INITIAL_VISIBLE
  const usesMobileCollapse =
    mobileInitialVisible != null && services.length > threshold
  const head = usesMobileCollapse ? services.slice(0, threshold) : services
  const tail = usesMobileCollapse ? services.slice(threshold) : []

  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className={styles.root}
      data-expanded={expanded || !usesMobileCollapse ? 'true' : 'false'}
      data-mobile-collapse={usesMobileCollapse ? 'true' : 'false'}
    >
      <ul className={styles.grid}>
        {head.map((service) => (
          <li key={service.id} className={styles.item}>
            <ServiceGridCard service={service} />
          </li>
        ))}
        {tail.length > 0 ? (
          <>
            <li className={styles.expandRow}>
              <button
                type="button"
                className={styles.expandBtn}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? 'Свернуть' : 'Показать все услуги'}
              </button>
            </li>
            <li className={styles.extraShell}>
              <div id={panelId} className={styles.extraClip}>
                <ul className={styles.extraList}>
                  {tail.map((service) => (
                    <li key={service.id} className={styles.item}>
                      <ServiceGridCard service={service} />
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          </>
        ) : null}
      </ul>
    </div>
  )
}