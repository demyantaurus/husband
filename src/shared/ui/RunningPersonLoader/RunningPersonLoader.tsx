import { cn } from '@/shared/lib/cn'

import styles from './RunningPersonLoader.module.css'

type RunningPersonLoaderProps = {
  className?: string
  label?: string
}

/** Animated running figure for form submit pending state */
export function RunningPersonLoader({
  className,
  label = 'Отправка',
}: RunningPersonLoaderProps) {
  return (
    <span className={cn(styles.root, className)} role="status" aria-live="polite">
      <span className={styles.track} aria-hidden="true">
        <svg className={styles.figure} viewBox="0 0 32 32" width="22" height="22">
          <g className={styles.limbs}>
            <path
              className={styles.legBack}
              d="M14 18 L10 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className={styles.legFront}
              d="M16 18 L22 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className={styles.armBack}
              d="M15 12 L9 17"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className={styles.armFront}
              d="M15 12 L22 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <circle cx="16" cy="7.5" r="3.2" fill="currentColor" />
          <path
            d="M16 11 v7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className={styles.srOnly}>{label}</span>
    </span>
  )
}
