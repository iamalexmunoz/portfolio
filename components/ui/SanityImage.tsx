import Image from 'next/image'
import { urlFor } from '@/sanity/lib/image'
import type { SanityImage as SanityImageType } from '@/sanity/lib/types'

type Props = {
  image?: SanityImageType
  /** Ancho máximo pedido al CDN de Sanity. */
  width?: number
  /** Si se pasa, recorta respetando el hotspot. Si no, usa la proporción original. */
  aspectRatio?: number
  sizes?: string
  className?: string
  priority?: boolean
  fill?: boolean
}

export function SanityImage({
  image,
  width = 1600,
  aspectRatio,
  sizes = '100vw',
  className,
  priority,
  fill,
}: Props) {
  if (!image?.asset) return null

  const dims = image.asset.metadata?.dimensions
  const ratio = aspectRatio ?? dims?.aspectRatio ?? 3 / 2
  const height = Math.round(width / ratio)

  let builder = urlFor(image).width(width)
  if (aspectRatio) builder = builder.height(height).fit('crop')

  const lqip = image.asset.metadata?.lqip
  const common = {
    src: builder.url(),
    alt: image.alt ?? '',
    sizes,
    className,
    priority,
    placeholder: lqip ? ('blur' as const) : ('empty' as const),
    blurDataURL: lqip,
  }

  if (fill) return <Image {...common} alt={common.alt} fill style={{ objectFit: 'cover' }} />

  return <Image {...common} alt={common.alt} width={width} height={height} />
}
