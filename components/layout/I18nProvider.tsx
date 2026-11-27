'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { DEFAULT_LOCALE, getDictionary, type Dictionary, type Locale } from '@/lib/i18n'

type I18n = { lang: Locale; t: Dictionary }

const I18nContext = createContext<I18n>({
  lang: DEFAULT_LOCALE,
  t: getDictionary(DEFAULT_LOCALE),
})

/** Idioma actual y textos fijos para los componentes de cliente. */
export function I18nProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <I18nContext.Provider value={{ lang, t: getDictionary(lang) }}>{children}</I18nContext.Provider>
  )
}

export const useI18n = () => useContext(I18nContext)
