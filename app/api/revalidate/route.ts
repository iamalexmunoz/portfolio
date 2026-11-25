import { revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { parseBody } from 'next-sanity/webhook'

type WebhookPayload = { _type?: string }

/**
 * Webhook de Sanity → revalida por tag (el `_type` del documento).
 * En sanity.io/manage: URL https://<dominio>/api/revalidate, proyección `{_type}`,
 * y el mismo secreto que SANITY_REVALIDATE_SECRET.
 */
export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
      true,
    )

    if (!isValidSignature) {
      return new Response('Firma no válida', { status: 401 })
    }
    if (!body?._type) {
      return new Response('Falta _type', { status: 400 })
    }

    revalidateTag(body._type, { expire: 0 })
    return NextResponse.json({ revalidated: body._type, now: Date.now() })
  } catch (error) {
    console.error('[api/revalidate]', error)
    return new Response((error as Error).message, { status: 500 })
  }
}
