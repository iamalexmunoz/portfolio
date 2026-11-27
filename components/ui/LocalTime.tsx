'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { useI18n } from '@/components/layout/I18nProvider'
import { INTL_LOCALE, type Locale } from '@/lib/i18n'

const TIME_ZONE = 'Europe/Madrid'

const offsetFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  timeZoneName: 'shortOffset',
})

/** Hora de Barcelona: "7:32 PM (CET)" en inglés, "19:32 (CET)" en catalán; CEST en verano. */
function barcelonaTime(lang: Locale) {
  const now = new Date()
  const time = new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: lang === 'en',
  }).format(now)
  const offset = offsetFormat.formatToParts(now).find((p) => p.type === 'timeZoneName')?.value
  const zone = offset === 'GMT+2' ? 'CEST' : 'CET'
  return `${time} (${zone})`
}

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, 10_000)
  return () => window.clearInterval(id)
}

export function LocalTime({ className }: { className?: string }) {
  const { lang } = useI18n()
  const read = useCallback(() => barcelonaTime(lang), [lang])
  // En servidor no hay hora "real" del visitante: se rellena al hidratar.
  const time = useSyncExternalStore(subscribe, read, () => '')

  return (
    <p className={className} suppressHydrationWarning>
      {time || ' '}
    </p>
  )
}
