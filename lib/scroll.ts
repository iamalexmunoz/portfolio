/** Evento global para pedir al feed que cargue todos los proyectos y baje al About. */
export const GOTO_ABOUT_EVENT = 'feed:goto-about'

export const SECTION_IDS = {
  home: 'home',
  projects: 'projects',
  about: 'about',
} as const

/** Número de proyectos que se cargan en cada tanda del infinite scroll. */
export const PROJECTS_PAGE_SIZE = 3
