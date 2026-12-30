'use client'

import Image from 'next/image'
import { useCallback, useEffect, useId, useState } from 'react'

import {
  hasInstalledPwa,
  isIos,
  isPwaMode,
  PWA_DISCOUNT_PERCENT,
  PWA_DISMISSED_KEY,
  PWA_INSTALLED_EVENT,
  PWA_INSTALLED_KEY,
  PWA_PROMPT_EVENT,
} from '@/shared/lib/pwa'
import { Button } from '@/shared/ui/Button'

import styles from './PwaInstallPrompt.module.css'

const SHOW_DELAY_MS = 4000
const TAPE_MARKS = Array.from({ length: 14 }, (_, index) => index + 1)

function readFlag(storage: 'local' | 'session', key: string): boolean {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key) === '1'
  } catch {
    return false
  }
}

function writeFlag(storage: 'local' | 'session', key: string) {
  try {
    ;(storage === 'local' ? localStorage : sessionStorage).setItem(key, '1')
  } catch {
    /* storage unavailable */
  }
}

function relatedAppsApiAvailable(): boolean {
  return typeof navigator !== 'undefined' && 'getInstalledRelatedApps' in navigator
}

async function alreadyInstalled(): Promise<boolean> {
  if (await hasInstalledPwa()) {
    writeFlag('local', PWA_INSTALLED_KEY)
    return true
  }
  if (relatedAppsApiAvailable()) {
    try {
      localStorage.removeItem(PWA_INSTALLED_KEY)
    } catch {
      /* storage unavailable */
    }
    return false
  }
  return readFlag('local', PWA_INSTALLED_KEY)
}

export function PwaInstallPrompt() {
  const titleId = useId()
  const [mode, setMode] = useState<'native' | 'ios' | null>(null)
  const [showIosSteps, setShowIosSteps] = useState(false)

  useEffect(() => {
    if (isPwaMode()) {
      writeFlag('local', PWA_INSTALLED_KEY)
      return
    }
    if (readFlag('session', PWA_DISMISSED_KEY)) return

    let cancelled = false
    let delayDone = false

    const hideIfInstalled = async () => {
      if (!(await alreadyInstalled())) return false
      cancelled = true
      setMode(null)
      return true
    }

    const tryShow = () => {
      if (cancelled || !delayDone) return
      if (readFlag('session', PWA_DISMISSED_KEY)) return
      void hideIfInstalled().then((installed) => {
        if (cancelled || installed) return
        if (window.__pwaPrompt) setMode('native')
        else if (isIos()) setMode('ios')
      })
    }

    const onInstalled = () => {
      cancelled = true
      writeFlag('local', PWA_INSTALLED_KEY)
      setMode(null)
    }

    const timer = window.setTimeout(async () => {
      if (await hideIfInstalled()) return
      delayDone = true
      tryShow()
    }, SHOW_DELAY_MS)

    window.addEventListener(PWA_PROMPT_EVENT, tryShow)
    window.addEventListener(PWA_INSTALLED_EVENT, onInstalled)
    window.addEventListener('focus', tryShow)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener(PWA_PROMPT_EVENT, tryShow)
      window.removeEventListener(PWA_INSTALLED_EVENT, onInstalled)
      window.removeEventListener('focus', tryShow)
    }
  }, [])

  const dismiss = useCallback(() => {
    writeFlag('session', PWA_DISMISSED_KEY)
    setMode(null)
  }, [])

  useEffect(() => {
    if (!mode) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.documentElement.hasAttribute('data-scroll-locked')) {
        dismiss()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, dismiss])

  async function install() {
    if (mode === 'ios') {
      setShowIosSteps(true)
      return
    }

    const prompt = window.__pwaPrompt
    if (!prompt) {
      dismiss()
      return
    }

    window.__pwaPrompt = null
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (choice.outcome === 'accepted') {
      writeFlag('local', PWA_INSTALLED_KEY)
      setMode(null)
    } else {
      dismiss()
    }
  }

  if (!mode) return null

  return (
    <aside className={styles.root} aria-labelledby={titleId} data-pwa-prompt>
      <div className={styles.tape}>
        <span className={styles.tapeCase} aria-hidden="true" />
        <p className={styles.tapeStrip}>
          <span className={styles.tapeScale} aria-hidden="true">
            {TAPE_MARKS.map((mark) => (
              <span key={mark} className={styles.tapeMark} data-major={mark % 5 === 0 || undefined}>
                <span>{mark}</span>
              </span>
            ))}
          </span>
          <strong className={styles.tapeValue}>−{PWA_DISCOUNT_PERCENT}%</strong>
          <span className={styles.tapeLabel}>на заказы из приложения</span>
        </p>
      </div>

      <button
        type="button"
        className={styles.close}
        aria-label="Закрыть предложение установить приложение"
        onClick={dismiss}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>

      <div className={styles.body}>
        <div className={styles.phone} aria-hidden="true">
          <span className={styles.notch} />
          <div className={styles.grid}>
            <span className={styles.app} />
            <span className={styles.app} />
            <span className={styles.app} />
            <Image src="/pwa/icon-192.png" alt="" width={40} height={40} className={styles.appIcon} />
          </div>
        </div>

        <div className={styles.copy}>
          <h2 id={titleId} className={styles.title}>
            Мастер на главном экране
          </h2>
          <p className={styles.text}>Добавьте приложение и вызывайте мастера в одно касание.</p>
        </div>
      </div>

      {showIosSteps ? (
        <ol className={styles.steps}>
          <li>
            Нажмите{' '}
            <strong>
              «Поделиться»{' '}
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className={styles.share}>
                <path
                  d="M8 1.5v8M5 4.5l3-3 3 3M3.5 7.5v6h9v-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </strong>
          </li>
          <li>
            Выберите <strong>«На экран „Домой“»</strong>
          </li>
        </ol>
      ) : (
        <Button className={styles.install} onClick={install}>
          Установить приложение
        </Button>
      )}
    </aside>
  )
}
