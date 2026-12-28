'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'

import { PushToggle } from '@/features/push-notifications'
import { useLeadModal } from '@/features/submit-lead'
import { mainNav, type NavLink } from '@/shared/config/navigation'
import { lockBodyScroll } from '@/shared/lib/lock-body-scroll'

import styles from './MobileNav.module.css'

type MobileNavProps = {
  phone?: string | null
  phoneHref?: string | null
}

const home: NavLink = { href: '/', label: 'Главная' }
const primaryHrefs = ['/services', '/prices']
const primary = primaryHrefs.flatMap((href) => mainNav.filter((item) => item.href === href))
const more = mainNav.filter((item) => !primaryHrefs.includes(item.href))

const icons: Record<string, ReactNode> = {
  '/': <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
  '/services': (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" />
  ),
  '/prices': (
    <>
      <path d="M4 4h7.5L20 12.5 12.5 20 4 11.5z" />
      <circle cx="8.5" cy="8.5" r="1.3" />
    </>
  ),
  '/blog': <path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h4" />,
  '/about': (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
  '/reviews': <path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3l-4.8 2.6 1-5.4-4-3.8 5.4-.7z" />,
  '/contacts': (
    <>
      <path d="M12 20s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 14.2 12 20 12 20z" />
      <circle cx="12" cy="9.5" r="2.2" />
    </>
  ),
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3.2" />,
  lead: <path d="M12 5v14M5 12h14" strokeWidth="2.6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  phone: (
    <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C10.9 18.5 5.5 13.1 5 5.6A1.5 1.5 0 0 1 6.5 4z" />
  ),
}

function Icon({ name }: { name: string }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name] ?? icons.more}
    </svg>
  )
}

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function MobileNav({ phone, phoneHref }: MobileNavProps) {
  const pathname = usePathname()
  const { openLead } = useLeadModal()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  const moreRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const unlock = lockBodyScroll()
    const trigger = moreRef.current
    sheetRef.current?.focus({ preventScroll: true })

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 960px)')
    const onDesktop = () => {
      if (desktop.matches) setOpen(false)
    }

    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onDesktop)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onDesktop)
      if (document.activeElement === document.body) trigger?.focus({ preventScroll: true })
    }
  }, [open])

  const close = () => setOpen(false)

  const onTabClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    close()
    if (pathname === href) {
      event.preventDefault()
      requestAnimationFrame(() => window.scrollTo({ top: 0 }))
    }
  }

  const renderTab = (item: NavLink) => {
    const active = !open && isActive(pathname, item.href)
    return (
      <Link
        key={item.href}
        href={item.href}
        className={styles.tab}
        data-active={active || undefined}
        aria-current={isActive(pathname, item.href) ? 'page' : undefined}
        onClick={(event) => onTabClick(event, item.href)}
      >
        <span className={styles.iconBox}>
          <Icon name={item.href} />
        </span>
        <span className={styles.label}>{item.label}</span>
      </Link>
    )
  }

  const moreActive = open || more.some((item) => isActive(pathname, item.href))

  return (
    <div className={styles.root}>
      {open ? (
        <>
          <button
            type="button"
            className={styles.overlay}
            aria-label="Закрыть меню"
            tabIndex={-1}
            onClick={close}
          />
          <div
            ref={sheetRef}
            id="mobile-more"
            className={styles.sheet}
            role="dialog"
            aria-label="Другие разделы"
            tabIndex={-1}
          >
            <span className={styles.handle} aria-hidden="true" />
            <nav className={styles.moreGrid} aria-label="Другие разделы">
              {more.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.moreLink}
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  onClick={(event) => onTabClick(event, item.href)}
                >
                  <Icon name={item.href} />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className={styles.push}>
              <PushToggle />
            </div>
            {phoneHref ? (
              <a className={styles.call} href={`tel:${phoneHref}`} onClick={close}>
                <Icon name="phone" />
                <span>
                  <span className={styles.callLabel}>Позвонить мастеру</span>
                  {phone ? <span className={styles.callPhone}>{phone}</span> : null}
                </span>
              </a>
            ) : null}
          </div>
        </>
      ) : null}

      <nav className={styles.bar} aria-label="Мобильная навигация">
        {renderTab(home)}
        {primary[0] ? renderTab(primary[0]) : null}
        <button
          type="button"
          className={`${styles.tab} ${styles.lead}`}
          aria-label="Оставить заявку"
          onClick={() => {
            close()
            openLead({ sourcePage: 'mobile-nav' })
          }}
        >
          <span className={styles.leadBox}>
            <Icon name="lead" />
          </span>
          <span className={styles.label}>Заявка</span>
        </button>
        {primary[1] ? renderTab(primary[1]) : null}
        <button
          ref={moreRef}
          type="button"
          className={styles.tab}
          data-active={moreActive || undefined}
          aria-expanded={open}
          aria-controls={open ? 'mobile-more' : undefined}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={styles.iconBox}>
            <Icon name={open ? 'close' : 'more'} />
          </span>
          <span className={styles.label}>Ещё</span>
        </button>
      </nav>
    </div>
  )
}
