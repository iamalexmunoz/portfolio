import { SanityImage } from '@/components/ui/SanityImage'
import { SECTION_IDS } from '@/lib/scroll'
import type { Home } from '@/sanity/lib/types'
import styles from './Hero.module.scss'

export function Hero({ data, fallbackTitle }: { data: Home; fallbackTitle: string }) {
  const hasMedia = Boolean(data?.media?.asset)

  return (
    <section
      id={SECTION_IDS.home}
      className={styles.hero}
      data-has-media={hasMedia || undefined}
      aria-label="Inicio"
    >
      {hasMedia && (
        <div className={styles.media}>
          <SanityImage image={data?.media} width={2400} fill priority sizes="100vw" />
        </div>
      )}

      <div className={styles.content}>
        <h1 className={styles.heading}>{data?.heading || fallbackTitle}</h1>
        {data?.intro && <p className={styles.intro}>{data.intro}</p>}
      </div>

      <span className={styles.scroll} aria-hidden="true">
        Scroll ↓
      </span>
    </section>
  )
}
