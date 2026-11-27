'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import styles from './LoopClone.module.scss'

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}

/**
 * Copia de la primera pantalla (la Home) al final de la página.
 * Mide exactamente lo que el viewport (window.innerHeight), que es lo que Lenis usa para su límite:
 * así la última posición de scroll se ve idéntica a la primera y el salto al principio no se nota.
 * Es invisible para lectores de pantalla (aria-hidden) pero responde al ratón, para que el
 * botón de tema funcione también aquí; lo que no deba ser clicable se marca como `inert` dentro.
 */
export function LoopClone({ children }: { children: ReactNode }) {
  const height = useSyncExternalStore(
    subscribeResize,
    () => window.innerHeight,
    () => null,
  )

  return (
    <div className={styles.clone} style={height ? { height } : undefined} aria-hidden="true">
      {children}
    </div>
  )
}
