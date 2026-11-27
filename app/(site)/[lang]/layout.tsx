import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { preload } from 'react-dom'
import 'lenis/dist/lenis.css'
import '@/styles/globals.scss'
import { I18nProvider } from '@/components/layout/I18nProvider'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { INTL_LOCALE, LOCALES, hasLocale } from '@/lib/i18n'
import { themeInitScript } from '@/lib/theme'
import { urlFor } from '@/sanity/lib/image'
import { getSettings } from '@/sanity/lib/fetchers'

// Solo /en y /ca: cualquier otro valor da 404
export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const settings = await getSettings(lang)
  const title = settings?.title || 'Alex Muñoz Papaseit'
  const description = settings?.description || undefined
  const ogImage = settings?.ogImage?.asset
    ? urlFor(settings.ogImage).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { absolute: title, template: `%s — ${title}` },
    description,
    // Versiones en cada idioma para buscadores
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])), 'x-default': '/en' },
    },
    openGraph: {
      title,
      description,
      locale: INTL_LOCALE[lang].replace('-', '_'),
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
  }
}

/** Layout raíz de la web, uno por idioma (/en, /ca). El Studio tiene el suyo en app/studio. */
export default async function SiteLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  // Única fuente visible al cargar: se precarga para evitar el salto de tipografía.
  preload('/fonts/Ronzino-Medium.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  })

  return (
    // data-theme lo fija un script antes de hidratar; de ahí suppressHydrationWarning.
    <html lang={lang} suppressHydrationWarning>
      <body>
        {/* Fija el modo claro/oscuro antes de pintar nada (sin parpadeo) */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <I18nProvider lang={lang}>
          <SmoothScroll>
            <main>{children}</main>
          </SmoothScroll>
        </I18nProvider>
      </body>
    </html>
  )
}
