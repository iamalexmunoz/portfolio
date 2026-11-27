'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION)
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

/** Permite a la página activar el bucle infinito de Lenis cuando el contenido ya está completo. */
const InfiniteLoopContext = createContext<(enabled: boolean) => void>(() => {})

export const useSetInfiniteLoop = () => useContext(InfiniteLoopContext)

/** Mantiene ScrollTrigger sincronizado con el scroll de Lenis. */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update)
  return null
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)
  const [infinite, setInfinite] = useState(false)
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  )

  useEffect(() => {
    // Lenis avanza con el ticker de GSAP (la instancia se crea después del primer render).
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <InfiniteLoopContext.Provider value={setInfinite}>
      <ReactLenis
        root
        ref={lenisRef}
        options={{
          autoRaf: false,
          anchors: true,
          lerp: reducedMotion ? 1 : 0.1,
          // En modo infinito Lenis envuelve el scroll: al llegar al final vuelve al principio
          // (y al revés). En táctil necesita syncTouch para poder controlar el scroll.
          infinite,
          syncTouch: infinite,
        }}
      >
        <ScrollTriggerSync />
        {children}
      </ReactLenis>
    </InfiniteLoopContext.Provider>
  )
}
