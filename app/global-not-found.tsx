import type { Metadata } from 'next'
import Link from 'next/link'
import '@/styles/globals.scss'

export const metadata: Metadata = {
  title: '404 — Alex Muñoz Papaseit',
}

/**
 * 404 para URLs que no existen. La web tiene varios layouts raíz (uno por idioma y el del
 * Studio), así que este archivo se renderiza solo, sin layout (ver experimental.globalNotFound).
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main
          style={{
            minHeight: '100svh',
            display: 'grid',
            placeItems: 'center',
            padding: '0.9375rem',
            textAlign: 'center',
          }}
        >
          <p>
            404 —{' '}
            <Link href="/en" style={{ textDecoration: 'underline' }}>
              Back home
            </Link>{' '}
            ·{' '}
            <Link href="/ca" style={{ textDecoration: 'underline' }}>
              Torna a l’inici
            </Link>
          </p>
        </main>
      </body>
    </html>
  )
}
