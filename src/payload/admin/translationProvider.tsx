'use client'

/**
 * Payload's TranslationProvider loads date-fns locales asynchronously, so the first client
 * paint can render `general:loading` while SSR already emitted formatted dates → React #418.
 * We synchronously seed known admin locales (ru) before hydration.
 */
import { importDateFNSLocale, t } from '@payloadcms/translations'
import type { ClientTranslationsObject } from '@payloadcms/translations'
import type { Locale } from 'date-fns'
import { enUS } from 'date-fns/locale/en-US'
import { ru as ruLocale } from 'date-fns/locale/ru'
import { useRouter } from 'next/navigation'
import React, { createContext, use, useEffect, useState, type ReactNode } from 'react'

const SYNC_DATE_FNS: Record<string, Locale> = {
  ru: ruLocale,
  'en-US': enUS,
}

function syncDateFns(key: string): Locale | undefined {
  return SYNC_DATE_FNS[key]
}

type TranslationProviderProps = {
  children: ReactNode
  dateFNSKey: string
  fallbackLang: string
  language: string
  languageOptions?: { label: string; value: string }[]
  switchLanguageServerAction: (lang: string) => Promise<void>
  translations: ClientTranslationsObject
}

type TranslationContextValue = {
  i18n: {
    dateFNS?: Locale
    dateFNSKey: string
    fallbackLanguage: string
    language: string
    t: (key: string, vars?: Record<string, unknown>) => string
    translations: ClientTranslationsObject
  }
  languageOptions?: { label: string; value: string }[]
  switchLanguage?: (lang: string) => Promise<void>
  t: (key: string, vars?: Record<string, unknown>) => string | undefined
}

const Context = createContext<TranslationContextValue>({
  i18n: {
    dateFNS: enUS,
    dateFNSKey: 'en-US',
    fallbackLanguage: 'en',
    language: 'en',
    t: (key) => key,
    translations: {} as ClientTranslationsObject,
  },
  languageOptions: undefined,
  switchLanguage: undefined,
  t: () => undefined,
})

export function TranslationProvider({
  children,
  dateFNSKey,
  fallbackLang,
  language,
  languageOptions,
  switchLanguageServerAction,
  translations,
}: TranslationProviderProps) {
  const router = useRouter()
  const [dateFNS, setDateFNS] = useState<Locale | undefined>(() => syncDateFns(dateFNSKey))

  const nextT = (key: string, vars?: Record<string, unknown>) =>
    t({ key, translations, vars })

  useEffect(() => {
    if (syncDateFns(dateFNSKey)) return
    let cancelled = false
    void importDateFNSLocale(dateFNSKey).then((locale) => {
      if (!cancelled) setDateFNS(locale)
    })
    return () => {
      cancelled = true
    }
  }, [dateFNSKey])

  const switchLanguage = async (lang: string) => {
    try {
      await switchLanguageServerAction(lang)
      router.refresh()
    } catch (error) {
      console.error(`Error loading language: "${lang}"`, error)
    }
  }

  return (
    <Context
      value={{
        i18n: {
          dateFNS,
          dateFNSKey,
          fallbackLanguage: fallbackLang,
          language,
          t: nextT,
          translations,
        },
        languageOptions,
        switchLanguage,
        t: nextT,
      }}
    >
      {children}
    </Context>
  )
}

export const useTranslation = () => use(Context)