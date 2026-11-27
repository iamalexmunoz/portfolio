import type { MetadataRoute } from 'next'
import { LOCALES } from '@/lib/i18n'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

// Web de una sola página por idioma: los proyectos no tienen URL propia.
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, `${siteUrl}/${l}`]))
  return LOCALES.map((lang) => ({
    url: `${siteUrl}/${lang}`,
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }))
}
