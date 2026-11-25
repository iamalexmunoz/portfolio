import { RichText } from '@/components/ui/RichText'
import { SanityImage } from '@/components/ui/SanityImage'
import { SECTION_IDS } from '@/lib/scroll'
import type { About as AboutType } from '@/sanity/lib/types'
import styles from './About.module.scss'

export function About({ data }: { data: AboutType }) {
  return (
    <section id={SECTION_IDS.about} className={styles.about} aria-labelledby="about-heading">
      <h2 id="about-heading" className={styles.heading}>
        {data?.heading || 'About'}
      </h2>

      <div className={styles.grid}>
        {data?.portrait?.asset && (
          <div className={styles.portrait}>
            <SanityImage
              image={data.portrait}
              width={1000}
              aspectRatio={4 / 5}
              sizes="(min-width: 1024px) 33vw, 100vw"
            />
          </div>
        )}

        <RichText value={data?.body} className={styles.body} />
      </div>

      {(data?.email || data?.links?.length) && (
        <footer className={styles.footer}>
          {data?.email && (
            <a href={`mailto:${data.email}`} className={styles.email}>
              {data.email}
            </a>
          )}
          {data?.links?.length ? (
            <ul className={styles.links}>
              {data.links.map((link) => (
                <li key={link._key}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </footer>
      )}
    </section>
  )
}
