'use client'

import type { MouseEvent } from 'react'
import { useLenis } from 'lenis/react'
import { GOTO_ABOUT_EVENT, SECTION_IDS } from '@/lib/scroll'
import styles from './Header.module.scss'

export function Header({ title }: { title: string }) {
  const lenis = useLenis()

  const scrollTo = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (id === SECTION_IDS.about) {
      // El About solo existe cuando se han cargado todos los proyectos.
      window.dispatchEvent(new Event(GOTO_ABOUT_EVENT))
      return
    }
    const target = document.getElementById(id)
    if (!target) return
    if (lenis) lenis.scrollTo(target)
    else target.scrollIntoView()
  }

  return (
    <header className={styles.header}>
      <a href={`#${SECTION_IDS.home}`} className={styles.logo} onClick={scrollTo(SECTION_IDS.home)}>
        {title}
      </a>
      <nav aria-label="Principal">
        <ul className={styles.nav}>
          <li>
            <a href={`#${SECTION_IDS.projects}`} onClick={scrollTo(SECTION_IDS.projects)}>
              Projects
            </a>
          </li>
          <li>
            <a href={`#${SECTION_IDS.about}`} onClick={scrollTo(SECTION_IDS.about)}>
              About
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
