'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLenis } from 'lenis/react'
import { ScrollTrigger } from '@/lib/gsap'
import { GOTO_ABOUT_EVENT, PROJECTS_PAGE_SIZE, SECTION_IDS } from '@/lib/scroll'
import { useInView } from '@/hooks/useInView'
import type { Project, ProjectsPage } from '@/sanity/lib/types'
import { ProjectItem } from './ProjectItem'
import styles from './ProjectsFeed.module.scss'

type Props = {
  initial: ProjectsPage
  /** Sección About (renderizada en servidor); se muestra al terminar de cargar los proyectos. */
  about: ReactNode
}

export function ProjectsFeed({ initial, about }: Props) {
  const [items, setItems] = useState<Project[]>(initial.items)
  const [total, setTotal] = useState(initial.total)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const pendingAboutRef = useRef(false)
  const loadingRef = useRef(false)
  const countRef = useRef(initial.items.length)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  const hasMore = items.length < total

  const loadMore = useCallback(
    async (all = false) => {
      if (loadingRef.current) return
      const start = countRef.current
      if (start >= total) return

      loadingRef.current = true
      setStatus('loading')
      try {
        const end = all ? total : start + PROJECTS_PAGE_SIZE
        const res = await fetch(`/api/projects?start=${start}&end=${end}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const page: ProjectsPage = await res.json()

        setItems((prev) => {
          const seen = new Set(prev.map((p) => p._id))
          const next = [...prev, ...page.items.filter((p) => !seen.has(p._id))]
          countRef.current = next.length
          return next
        })
        // Si se borró contenido mientras tanto, evitamos pedir de más.
        setTotal(page.items.length ? page.total : countRef.current)
        setStatus('idle')
      } catch (error) {
        console.error('[ProjectsFeed] Error cargando proyectos', error)
        setStatus('error')
      } finally {
        loadingRef.current = false
      }
    },
    [total],
  )

  // Infinite scroll: el centinela se observa con margen para cargar antes de llegar al final.
  const sentinelVisible = useInView(sentinelRef, {
    rootMargin: '0px 0px 100% 0px',
    enabled: hasMore && status !== 'error',
  })

  useEffect(() => {
    if (!hasMore || status !== 'idle') return
    // Si se ha pedido ir al About, se carga todo lo que falte de una vez.
    if (pendingAboutRef.current) void loadMore(true)
    else if (sentinelVisible) void loadMore()
  }, [sentinelVisible, hasMore, status, items.length, loadMore])

  // Cada vez que cambia la altura del documento hay que recalcular los ScrollTriggers.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [items.length, hasMore])

  const scrollToAbout = useCallback(() => {
    const target = document.getElementById(SECTION_IDS.about)
    if (!target) return
    if (lenis) lenis.scrollTo(target)
    else target.scrollIntoView()
  }, [lenis])

  // Enlace "About" del header: carga lo que falte y baja al About.
  useEffect(() => {
    const onGotoAbout = () => {
      if (countRef.current >= total) {
        scrollToAbout()
        return
      }
      pendingAboutRef.current = true
      void loadMore(true)
    }
    window.addEventListener(GOTO_ABOUT_EVENT, onGotoAbout)
    return () => window.removeEventListener(GOTO_ABOUT_EVENT, onGotoAbout)
  }, [loadMore, scrollToAbout, total])

  useEffect(() => {
    if (!pendingAboutRef.current || hasMore) return
    pendingAboutRef.current = false
    scrollToAbout()
  }, [hasMore, scrollToAbout])

  return (
    <>
      <section id={SECTION_IDS.projects} className={styles.projects} aria-label="Projects">
        {items.map((project, index) => (
          <ProjectItem key={project._id} project={project} index={index} />
        ))}

        {items.length === 0 && <p className={styles.empty}>Todavía no hay proyectos.</p>}

        {hasMore && (
          <div ref={sentinelRef} className={styles.sentinel} aria-live="polite">
            {status === 'loading' && <span>Cargando…</span>}
            {status === 'error' && (
              <button type="button" onClick={() => void loadMore()} className={styles.retry}>
                Error al cargar. Reintentar
              </button>
            )}
          </div>
        )}
      </section>

      {!hasMore && about}
    </>
  )
}
