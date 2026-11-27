'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useI18n } from '@/components/layout/I18nProvider'
import styles from './CopyEmail.module.scss'

/** Email que se copia al portapapeles; al pasar el ratón aparece "copy to clipboard". */
export function CopyEmail({ email }: { email: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeout.current), [])

  const copy = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!navigator.clipboard) return // sin clipboard: se abre el mailto
    event.preventDefault()
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      clearTimeout(timeout.current)
      timeout.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const at = email.indexOf('@')

  return (
    <a href={`mailto:${email}`} onClick={copy} className={styles.email}>
      {/* Si no cabe en la columna (móvil), se parte justo después de la @ */}
      <span className={styles.address}>
        {at > 0 ? (
          <>
            {email.slice(0, at + 1)}
            <wbr />
            {email.slice(at + 1)}
          </>
        ) : (
          email
        )}
      </span>
      <span className={styles.hint} data-visible={copied || undefined} aria-live="polite">
        {copied ? t.copied : t.copyToClipboard}
      </span>
    </a>
  )
}
