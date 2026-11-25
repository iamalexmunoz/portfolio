import type { Metadata } from 'next'
import 'lenis/dist/lenis.css'
import '@/styles/globals.scss'
import { Header } from '@/components/layout/Header'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { urlFor } from '@/sanity/lib/image'
import { getSettings } from '@/sanity/lib/fetchers'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const title = settings?.title || 'Àlex Muñoz'
  const ogImage = settings?.ogImage?.asset
    ? urlFor(settings.ogImage).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    title: { absolute: title, template: `%s — ${title}` },
    description: settings?.description || undefined,
    openGraph: {
      title,
      description: settings?.description || undefined,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
  }
}

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const settings = await getSettings()

  return (
    <SmoothScroll>
      <Header title={settings?.title || 'Àlex Muñoz'} />
      <main>{children}</main>
    </SmoothScroll>
  )
}
