import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'
import { Container } from '@/shared/ui/Container'
import { ScrollReveal } from '@/shared/ui/ScrollReveal'

import styles from './Section.module.css'

type SectionProps = {
  id?: string
  title?: string
  lead?: string
  children: ReactNode
  className?: string
  tone?: 'default' | 'muted'
  /** Title/lead + body use full container width */
  fullWidth?: boolean
}

export function Section({
  id,
  title,
  lead,
  children,
  className,
  tone = 'default',
  fullWidth = false,
}: SectionProps) {
  return (
    <section id={id} className={cn(styles.root, tone === 'muted' && styles.muted, className)}>
      <Container>
        {(title || lead) && (
          <ScrollReveal>
            <header className={cn(styles.header, fullWidth && styles.headerWide)}>
              {title ? <h2 className={styles.title}>{title}</h2> : null}
              {lead ? <p className={styles.lead}>{lead}</p> : null}
            </header>
          </ScrollReveal>
        )}
        {children}
      </Container>
    </section>
  )
}
