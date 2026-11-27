import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, hasLocale } from '@/lib/i18n'
import { getProjects } from '@/sanity/lib/fetchers'

const MAX_BATCH = 24

function toInt(value: string | null, fallback: number) {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

/** Devuelve una tanda de proyectos para el infinite scroll: /api/projects?start=3&end=6&lang=ca */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const start = toInt(searchParams.get('start'), 0)
  const requestedEnd = toInt(searchParams.get('end'), start + 3)
  const end = Math.min(Math.max(requestedEnd, start), start + MAX_BATCH)
  const langParam = searchParams.get('lang') ?? ''
  const lang = hasLocale(langParam) ? langParam : DEFAULT_LOCALE

  try {
    const page = await getProjects(start, end, lang)
    return NextResponse.json(page)
  } catch (error) {
    console.error('[api/projects]', error)
    return NextResponse.json({ error: 'No se pudieron cargar los proyectos' }, { status: 500 })
  }
}
