'use client'

import { useSyncExternalStore } from 'react'
import { THEME_STORAGE_KEY, type Theme } from '@/lib/theme'
import { useI18n } from '@/components/layout/I18nProvider'
import { PixelIcon } from './PixelIcon'
import styles from './ThemeToggle.module.scss'

/** Lee el tema de <html data-theme> (lo fija el script inicial y este botón). */
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

/** Debe coincidir con la duración de .theme-transition en styles/globals.scss. */
const TRANSITION_MS = 600
const TRANSITION_CLASS = 'theme-transition'
let transitionTimer: number | undefined

/** Botón de modo claro/oscuro con icono pixelado (sol en claro, luna en oscuro). */
export function ThemeToggle({
  className,
  focusable = true,
}: {
  className?: string
  /** false en la copia del bucle: clicable con el ratón, pero fuera del orden de tabulación. */
  focusable?: boolean
}) {
  const { t } = useI18n()
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light' as Theme)
  const next: Theme = theme === 'light' ? 'dark' : 'light'

  const toggle = () => {
    const root = document.documentElement
    // Transición suave de colores solo durante el cambio (ver .theme-transition en globals.scss)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add(TRANSITION_CLASS)
      window.clearTimeout(transitionTimer)
      transitionTimer = window.setTimeout(
        () => root.classList.remove(TRANSITION_CLASS),
        TRANSITION_MS + 100,
      )
    }
    root.dataset.theme = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Sin almacenamiento disponible: el tema solo dura esta visita.
    }
  }

  return (
    <button
      type="button"
      className={[styles.toggle, className].filter(Boolean).join(' ')}
      onClick={toggle}
      tabIndex={focusable ? undefined : -1}
      aria-label={next === 'dark' ? t.theme.toDark : t.theme.toLight}
    >
      <PixelIcon name={theme === 'light' ? 'sun' : 'moon'} size={15} />
    </button>
  )
}
