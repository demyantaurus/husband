'use client'

import dynamic from 'next/dynamic'

import styles from './LeadForm.module.css'

const LeadForm = dynamic(
  () => import('./LeadForm').then((mod) => ({ default: mod.LeadForm })),
  {
    ssr: false,
    loading: () => (
      <div className={styles.root} aria-busy="true" aria-label="Загрузка формы">
        <div className={styles.skeletonBlock} />
        <div className={styles.skeletonBlock} />
        <div className={styles.skeletonBlockWide} />
      </div>
    ),
  },
)

export { LeadForm as LeadFormLazy }
