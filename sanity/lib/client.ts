import { createClient, type QueryParams } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
})

const isDev = process.env.NODE_ENV === 'development'

/**
 * Fetch con caché de Next y revalidación por tag.
 * El webhook de Sanity llama a /api/revalidate con el `_type` del documento;
 * `revalidate` es la red de seguridad si el webhook no está configurado.
 * En desarrollo no se cachea para ver los cambios del Studio al momento.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
  revalidate = 3600,
}: {
  query: string
  params?: QueryParams
  tags?: string[]
  revalidate?: number | false
}): Promise<T> {
  return client.fetch<T>(query, params, {
    useCdn: !isDev,
    next: { revalidate: isDev ? 0 : revalidate, tags },
  })
}
