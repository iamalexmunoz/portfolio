'use client'

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION)
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

/** Mantiene ScrollTrigger sincronizado con el scroll de Lenis. */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update)
  return null
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)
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
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, anchors: true, lerp: reducedMotion ? 1 : 0.1 }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  )
}
