'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ScrollTrigger } from '@/lib/gsap'
import { PROJECTS_PAGE_SIZE, SECTION_IDS } from '@/lib/scroll'
import { useInView } from '@/hooks/useInView'
import { useI18n } from '@/components/layout/I18nProvider'
import type { Project, ProjectsPage } from '@/sanity/lib/types'
import { useSetInfiniteLoop } from '@/components/layout/SmoothScroll'
import { LoopClone } from './LoopClone'
import { ProjectItem } from './ProjectItem'
import styles from './ProjectsFeed.module.scss'

type Props = {
  initial: ProjectsPage
  /** Sección About (renderizada en servidor); se muestra al terminar de cargar los proyectos. */
  about: ReactNode
  /** Copia de la Home que cierra el bucle: después del About vuelve a empezar la página. */
  homeClone: ReactNode
}

export function ProjectsFeed({ initial, about, homeClone }: Props) {
  const setInfiniteLoop = useSetInfiniteLoop()
  const { lang, t } = useI18n()
  const [items, setItems] = useState<Project[]>(initial.items)
  const [total, setTotal] = useState(initial.total)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  const loadingRef = useRef(false)
  const countRef = useRef(initial.items.length)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const hasMore = items.length < total

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return
    const start = countRef.current
    if (start >= total) return

    loadingRef.current = true
    setStatus('loading')
    try {
      const end = start + PROJECTS_PAGE_SIZE
      const res = await fetch(`/api/projects?start=${start}&end=${end}&lang=${lang}`)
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
  }, [total, lang])

  // Infinite scroll: el centinela se observa con margen para cargar antes de llegar al final.
  const sentinelVisible = useInView(sentinelRef, {
    rootMargin: '0px 0px 100% 0px',
    enabled: hasMore && status !== 'error',
  })

  useEffect(() => {
    if (sentinelVisible && hasMore && status === 'idle') void loadMore()
  }, [sentinelVisible, hasMore, status, items.length, loadMore])

  // Cada vez que cambia la altura del documento hay que recalcular los ScrollTriggers.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [items.length, hasMore])

  // Con todo cargado (About + copia de la Home al final) se activa el scroll infinito.
  useEffect(() => {
    setInfiniteLoop(!hasMore)
    return () => setInfiniteLoop(false)
  }, [hasMore, setInfiniteLoop])

  return (
    <>
      <section id={SECTION_IDS.projects} className={styles.projects} aria-label={t.works}>
        {items.map((project, index) => (
          <ProjectItem key={project._id} project={project} index={index} />
        ))}

        {items.length === 0 && <p className={styles.status}>{t.noProjects}</p>}

        {hasMore && (
          <div ref={sentinelRef} className={styles.status} aria-live="polite">
            {status === 'loading' && <span>{t.loading}</span>}
            {status === 'error' && (
              <button type="button" onClick={() => void loadMore()} className={styles.retry}>
                {t.retry}
              </button>
            )}
          </div>
        )}
      </section>

      {!hasMore && (
        <>
          {about}
          {/* La primera pantalla incluye el inicio del primer proyecto, así que también se copia. */}
          <LoopClone>
            {homeClone}
            {items[0] && (
              // El proyecto copiado no es interactivo (enlaces duplicados)
              <section className={styles.projects} inert>
                <ProjectItem project={items[0]} index={0} clone />
              </section>
            )}
          </LoopClone>
        </>
      )}
    </>
  )
}
