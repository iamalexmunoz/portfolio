'use client'

import { useI18n } from '@/components/layout/I18nProvider'
import { RichText } from '@/components/ui/RichText'
import { PixelMedia } from '@/components/ui/PixelMedia'
import { VideoControls } from '@/components/ui/VideoControls'
import type { Project } from '@/sanity/lib/types'
import styles from './ProjectItem.module.scss'

/** "https://www.example.org/" → "example.org" */
function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

type Props = {
  project: Project
  index: number
  /** Copia para el bucle infinito: sin id y con imágenes prioritarias. */
  clone?: boolean
}

export function ProjectItem({ project, index, clone = false }: Props) {
  const { t } = useI18n()
  const number = String(index + 1).padStart(2, '0')
  const titleId = clone ? undefined : `${project.slug}-title`

  return (
    <article
      id={clone ? undefined : project.slug}
      className={styles.project}
      aria-labelledby={titleId}
    >
      <div className={styles.info}>
        <div className={styles.row}>
          <p>{number}</p>
          <h3 id={titleId}>{project.title}</h3>
        </div>

        <RichText value={project.description} className={styles.description} />

        {project.credits?.length ? (
          <dl className={styles.credits}>
            {project.credits.map((credit) => (
              <div key={credit._key ?? credit.label} className={styles.row}>
                <dt>{credit.label}</dt>
                <dd>
                  {credit.url ? (
                    <a
                      href={credit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                    >
                      {credit.name}
                    </a>
                  ) : (
                    credit.name
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {project.link && (
          <div className={styles.row}>
            <p>{t.link}</p>
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              {displayUrl(project.link)}
            </a>
          </div>
        )}
      </div>

      <div
        className={styles.media}
        data-pixel-trigger
        // Fondo de color: se pinta en el propio bloque
        style={
          project.backgroundType === 'color' && project.backgroundColor
            ? { backgroundColor: project.backgroundColor }
            : undefined
        }
      >
        {/* Imagen o vídeo de fondo; se despixelan al hacer scroll (el pantallazo, un poco después) */}
        {project.backgroundType === 'video' && project.backgroundVideo?.url ? (
          <PixelMedia
            video={project.backgroundVideo}
            poster={project.backgroundPoster}
            priority={index === 0}
            pixelate={!clone}
          />
        ) : project.backgroundType === 'image' ? (
          <PixelMedia
            image={project.background}
            width={2400}
            sizes="(min-width: 768px) 66vw, 100vw"
            priority={index === 0}
            pixelate={!clone}
          />
        ) : null}
        {/* Pantallazo: imagen o vídeo con controles propios */}
        {project.screenType === 'video' && project.screenVideo?.url ? (
          <div className={styles.screen}>
            <PixelMedia
              video={project.screenVideo}
              poster={project.screenPoster}
              priority={index === 0}
              pixelate={!clone}
              lag={10}
              overlay={clone ? undefined : <VideoControls label={project.title} />}
            />
          </div>
        ) : project.screenType === 'image' && project.screen?.asset ? (
          <div className={styles.screen}>
            <PixelMedia
              image={project.screen}
              width={1920}
              sizes="(min-width: 768px) 50vw, 80vw"
              priority={index === 0}
              pixelate={!clone}
              lag={10}
            />
          </div>
        ) : null}
      </div>
    </article>
  )
}
