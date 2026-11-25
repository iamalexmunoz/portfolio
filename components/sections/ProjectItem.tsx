'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { RichText } from '@/components/ui/RichText'
import { SanityImage } from '@/components/ui/SanityImage'
import type { Project } from '@/sanity/lib/types'
import styles from './ProjectItem.module.scss'

type Props = {
  project: Project
  index: number
}

export function ProjectItem({ project, index }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]', ref.current).forEach((el) => {
          gsap.from(el, {
            y: 60,
            autoAlpha: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const number = String(index + 1).padStart(2, '0')
  const meta = [project.client, project.year].filter(Boolean).join(' — ')

  return (
    <article
      ref={ref}
      id={project.slug}
      className={styles.project}
      aria-labelledby={`${project.slug}-title`}
    >
      <header className={styles.header} data-reveal>
        <span className={styles.index}>{number}</span>
        <h2 id={`${project.slug}-title`} className={styles.title}>
          {project.title}
        </h2>
        {meta && <p className={styles.meta}>{meta}</p>}
        {project.disciplines?.length ? (
          <ul className={styles.disciplines}>
            {project.disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        ) : null}
      </header>

      {project.cover?.asset && (
        <div className={styles.cover} data-reveal>
          <SanityImage image={project.cover} width={2400} sizes="100vw" />
        </div>
      )}

      {project.description?.length ? (
        <div className={styles.description} data-reveal>
          <RichText value={project.description} />
        </div>
      ) : null}

      {project.gallery?.length ? (
        <div className={styles.gallery}>
          {project.gallery.map((image) => (
            <figure key={image._key} className={styles.figure} data-reveal>
              <SanityImage image={image} width={1400} sizes="(min-width: 768px) 50vw, 100vw" />
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          ))}
        </div>
      ) : null}
    </article>
  )
}
