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

export type GalleryImage = SanityImage & { _key: string }

export type Home = {
  heading?: string
  intro?: string
  media?: SanityImage
} | null

export type Project = {
  _id: string
  title: string
  slug: string
  client?: string
  year?: number
  disciplines?: string[]
  description?: PortableTextBlock[]
  cover?: SanityImage
  gallery?: GalleryImage[]
}

export type About = {
  heading?: string
  body?: PortableTextBlock[]
  portrait?: SanityImage
  email?: string
  links?: { _key: string; label: string; url: string }[]
} | null

export type Settings = {
  title?: string
  description?: string
  ogImage?: SanityImage
} | null

export type ProjectsPage = {
  items: Project[]
  total: number
}
