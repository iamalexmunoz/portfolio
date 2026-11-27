import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, hasLocale, type Locale } from '@/lib/i18n'

/** Idioma preferido según la cabecera Accept-Language (el primero que soportemos, por peso). */
function fromAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=')
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 }
    })
    .sort((a, b) => b.q - a.q)
  return (ranked.find((r) => hasLocale(r.lang))?.lang as Locale | undefined) ?? null
}

/**
 * Las páginas viven en /en y /ca. Si se entra sin idioma (p. ej. "/"), se redirige al último
 * idioma elegido (cookie) o, si no hay, al del navegador; por defecto, inglés.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasPrefix = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (hasPrefix) return

  const cookie = request.cookies.get(LOCALE_COOKIE)?.value
  const locale =
    (cookie && hasLocale(cookie) ? cookie : null) ??
    fromAcceptLanguage(request.headers.get('accept-language')) ??
    DEFAULT_LOCALE

  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Todo menos la API, el Studio, los internos de Next y los archivos (con extensión)
  matcher: ['/((?!api|studio|_next|.*\\..*).*)'],
}
