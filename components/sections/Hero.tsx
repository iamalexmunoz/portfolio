import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { LocalTime } from '@/components/ui/LocalTime'
import { PixelTrail } from '@/components/ui/PixelTrail'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { getDictionary, INTL_LOCALE, type Locale } from '@/lib/i18n'
import { SECTION_IDS } from '@/lib/scroll'
import type { Home, Settings } from '@/sanity/lib/types'
import styles from './Hero.module.scss'

/** EN: "Jan, 2027" · CA: "gen. 2027" */
function formatUpdated(iso: string | undefined, lang: Locale) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const month = new Intl.DateTimeFormat(INTL_LOCALE[lang], { month: 'short', timeZone: 'UTC' })
    .formatToParts(d)
    .find((p) => p.type === 'month')?.value
  const year = d.getUTCFullYear()
  return lang === 'en' ? `${month}, ${year}` : `${month} ${year}`
}

type Props = {
  data: Home
  settings: Settings
  lang: Locale
  /** Copia para el bucle infinito: sin id para no duplicar anclas. */
  clone?: boolean
}

/** Home: nombre · descripción · hora local, centrado; abajo la cabecera de proyectos. */
export function Hero({ data, settings, lang, clone = false }: Props) {
  const t = getDictionary(lang)
  const updated = formatUpdated(data?.updatedAt, lang)
  const Name = clone ? 'p' : 'h1'

  return (
    <section
      id={clone ? undefined : SECTION_IDS.home}
      className={styles.hero}
      aria-label={clone ? undefined : t.intro}
    >
      <ThemeToggle className={styles.theme} focusable={!clone} />
      <LanguageSwitcher className={styles.language} focusable={!clone} />

      <div className={styles.intro}>
        <Name className={styles.name}>{settings?.title || 'Alex Muñoz Papaseit'}</Name>
        {data?.tagline && <p className={styles.tagline}>{data.tagline}</p>}
        <LocalTime className={styles.time} />
      </div>

      <div className={styles.works}>
        <h2 className={styles.worksLabel}>{data?.worksLabel || t.selectedProjects}</h2>
        {updated && <p className={styles.updated}>{t.lastUpdated(updated)}</p>}
      </div>

      {/* Rastro pixelado que sigue al ratón; compartido con la copia del final del bucle */}
      <PixelTrail />
    </section>
  )
}
