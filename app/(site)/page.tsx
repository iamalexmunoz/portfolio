import { About } from '@/components/sections/About'
import { Hero } from '@/components/sections/Hero'
import { ProjectsFeed } from '@/components/sections/ProjectsFeed'
import { PROJECTS_PAGE_SIZE } from '@/lib/scroll'
import { getAbout, getHome, getProjects, getSettings } from '@/sanity/lib/fetchers'

/**
 * Página única: Home (fullscreen) → proyectos (infinite scroll) → About (fullscreen).
 * La primera tanda de proyectos se renderiza en servidor; el resto se pide a /api/projects.
 */
export default async function Page() {
  const [home, about, settings, projects] = await Promise.all([
    getHome(),
    getAbout(),
    getSettings(),
    getProjects(0, PROJECTS_PAGE_SIZE),
  ])

  return (
    <>
      <Hero data={home} fallbackTitle={settings?.title || 'Àlex Muñoz'} />
      <ProjectsFeed initial={projects} about={<About data={about} />} />
    </>
  )
}
