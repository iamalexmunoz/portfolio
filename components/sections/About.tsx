import { CopyEmail } from '@/components/ui/CopyEmail'
import { CreditText } from '@/components/ui/CreditText'
import { RichText } from '@/components/ui/RichText'
import { PixelMedia } from '@/components/ui/PixelMedia'
import { getDictionary, type Locale } from '@/lib/i18n'
import { SECTION_IDS } from '@/lib/scroll'
import type { About as AboutType, Settings } from '@/sanity/lib/types'
import styles from './About.module.scss'

type Props = {
  data: AboutType
  settings: Settings
  lang: Locale
}

type ListItem = { key: string; text: string; url?: string }

/** Fila "etiqueta | lista"; los elementos con url se enlazan (en otra pestaña). */
function ListRow({ label, items }: { label: string; items?: ListItem[] }) {
  if (!items?.length) return null
  return (
    <div className={styles.row}>
      <h3>{label}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                {item.text}
              </a>
            ) : (
              item.text
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function About({ data, settings, lang }: Props) {
  const t = getDictionary(lang)
  const name = settings?.title || 'Alex Muñoz Papaseit'
  const year = new Date().getFullYear()

  return (
    <section id={SECTION_IDS.about} className={styles.about} aria-labelledby="about-heading">
      <div className={styles.content}>
        <div className={styles.info}>
          <p>{name}</p>
          <RichText value={data?.bio} className={styles.bio} />

          {(settings?.phone || settings?.email) && (
            <div className={styles.row}>
              <h3>{t.contact}</h3>
              <div>
                {settings?.phone && (
                  <p>
                    <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className={styles.link}>
                      {settings.phone}
                    </a>
                  </p>
                )}
                {settings?.email && <CopyEmail email={settings.email} />}
              </div>
            </div>
          )}

          <ListRow
            label={t.services}
            items={data?.services?.map((text, i) => ({ key: `${i}-${text}`, text }))}
          />
          <ListRow
            label={data?.clientsLabel || t.clients}
            items={data?.clients
              ?.filter((c) => c?.name)
              .map((c) => ({ key: c._key, text: c.name, url: c.url }))}
          />
        </div>

        <h2 id="about-heading" className={styles.label}>
          {data?.label || t.about}
        </h2>

        {data?.portrait?.asset && (
          <figure className={styles.portrait}>
            <div className={styles.portraitImage}>
              <PixelMedia image={data.portrait} width={800} sizes="(min-width: 768px) 16vw, 50vw" />
            </div>
            <figcaption>
              <CreditText credit={data.portraitCredit} />
            </figcaption>
          </figure>
        )}
      </div>

      <footer className={styles.footer}>
        <p className={styles.copyright}>
          © {year} {name}. {t.allRightsReserved}
        </p>
        {data?.footerNote && <p className={styles.note}>{data.footerNote}</p>}
        <CreditText credit={data?.siteCredit} className={styles.siteCredit} />
      </footer>
    </section>
  )
}
