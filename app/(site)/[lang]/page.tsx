import { notFound } from 'next/navigation'
import { About } from '@/components/sections/About'
import { Hero } from '@/components/sections/Hero'
import { ProjectsFeed } from '@/components/sections/ProjectsFeed'
import { hasLocale } from '@/lib/i18n'
import { PROJECTS_PAGE_SIZE } from '@/lib/scroll'
import { getAbout, getHome, getProjects, getSettings } from '@/sanity/lib/fetchers'

/**
 * Página única en bucle: Home (fullscreen) → proyectos → About (fullscreen) → Home → …
 * Una por idioma (/en, /ca). La primera tanda de proyectos se renderiza en servidor; el resto
 * se pide a /api/projects. Cuando ya está todo cargado se añade una copia de la Home y Lenis
 * pasa a modo infinito.
 */
export default async function Page({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const [home, about, settings, projects] = await Promise.all([
    getHome(lang),
    getAbout(lang),
    getSettings(lang),
    getProjects(0, PROJECTS_PAGE_SIZE, lang),
  ])

  return (
    <>
      <Hero data={home} settings={settings} lang={lang} />
      <ProjectsFeed
        initial={projects}
        about={<About data={about} settings={settings} lang={lang} />}
        homeClone={<Hero data={home} settings={settings} lang={lang} clone />}
      />
    </>
  )
}
