'use client'

import { LOCALE_COOKIE, LOCALE_NAMES, LOCALES, type Locale } from '@/lib/i18n'
import { useI18n } from '@/components/layout/I18nProvider'
import styles from './LanguageSwitcher.module.scss'

/** Guarda el idioma elegido para que "/" vuelva a él (lo lee proxy.ts). */
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`
}

/**
 * "EN / CA": enlaces a /en y /ca. Guarda la elección en una cookie para que "/" vuelva a ese
 * idioma (lo lee proxy.ts). Es una navegación completa: cada idioma tiene su layout raíz.
 */
export function LanguageSwitcher({
  className,
  focusable = true,
}: {
  className?: string
  /** false en la copia del bucle: clicable con el ratón, pero fuera del orden de tabulación. */
  focusable?: boolean
}) {
  const { lang, t } = useI18n()

  return (
    <nav className={[styles.switcher, className].filter(Boolean).join(' ')} aria-label={t.language}>
      {LOCALES.map((locale, i) => (
        <span key={locale} className={styles.item}>
          {i > 0 && <span aria-hidden="true">/</span>}
          <a
            href={`/${locale}`}
            hrefLang={locale}
            lang={locale}
            aria-label={LOCALE_NAMES[locale]}
            aria-current={locale === lang ? 'true' : undefined}
            tabIndex={focusable ? undefined : -1}
            onClick={() => rememberLocale(locale)}
            className={styles.link}
          >
            {locale.toUpperCase()}
          </a>
        </span>
      ))}
    </nav>
  )
}
