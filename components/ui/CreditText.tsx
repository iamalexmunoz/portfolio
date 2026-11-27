import type { Credit } from '@/sanity/lib/types'
import styles from './CreditText.module.scss'

/** "Photo by Salva López" / "Code by Jordi Garreta <3", con enlace opcional. */
export function CreditText({ credit, className }: { credit?: Credit; className?: string }) {
  if (!credit?.label && !credit?.name) return null
  const text = [credit.label, credit.name].filter(Boolean).join(' ')

  if (!credit.url) return <p className={className}>{text}</p>

  return (
    <p className={className}>
      <a href={credit.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
        {text}
      </a>
    </p>
  )
}
