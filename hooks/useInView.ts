'use client'

import { useEffect, useState, type RefObject } from 'react'

/** Devuelve true mientras el elemento está dentro del viewport (ampliado con rootMargin). */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { rootMargin = '0px', enabled = true }: { rootMargin?: string; enabled?: boolean } = {},
) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin, enabled])

  return enabled && inView
}
