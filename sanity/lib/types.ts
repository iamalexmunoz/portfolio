import type { PortableTextBlock } from 'next-sanity'

export type SanityImage = {
  asset?: {
    _id: string
    url: string
    metadata?: {
      lqip?: string
      dimensions?: { width: number; height: number; aspectRatio: number }
    }
  }
  alt?: string
  caption?: string
  hotspot?: { x: number; y: number; height: number; width: number }
  crop?: { top: number; bottom: number; left: number; right: number }
}

export type Credit = { _key?: string; label: string; name: string; url?: string }

export type Home = {
  tagline?: string
  worksLabel?: string
  updatedAt?: string
} | null

export type Project = {
  _id: string
  title: string
  slug: string
  description?: PortableTextBlock[]
  credits?: Credit[]
  link?: string
  backgroundType: 'color' | 'image' | 'video'
  /** Hex, p. ej. "#e8e4dc" */
  backgroundColor?: string
  background?: SanityImage
  backgroundVideo?: { url: string; mimeType?: string }
  backgroundPoster?: SanityImage
  screenType: 'image' | 'video'
  screen?: SanityImage
  screenVideo?: { url: string; mimeType?: string }
  screenPoster?: SanityImage
}

export type About = {
  label?: string
  bio?: PortableTextBlock[]
  services?: string[]
  clientsLabel?: string
  clients?: { _key: string; name: string; url?: string }[]
  portrait?: SanityImage
  portraitCredit?: Credit
  footerNote?: string
  siteCredit?: Credit
} | null

export type Settings = {
  title?: string
  description?: string
  ogImage?: SanityImage
  phone?: string
  email?: string
} | null

export type ProjectsPage = {
  items: Project[]
  total: number
}
