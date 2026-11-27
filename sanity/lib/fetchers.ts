import type { Locale } from '@/lib/i18n'
import { sanityFetch } from './client'
import {
  ABOUT_QUERY,
  HOME_QUERY,
  PROJECTS_COUNT_QUERY,
  SETTINGS_QUERY,
  projectsQuery,
} from './queries'
import type { About, Home, Project, ProjectsPage, Settings } from './types'

// Todas las consultas reciben el idioma ($lang); los textos traducibles caen al inglés si faltan.

export const getHome = (lang: Locale) =>
  sanityFetch<Home>({ query: HOME_QUERY, params: { lang }, tags: ['home'] })

export const getAbout = (lang: Locale) =>
  sanityFetch<About>({ query: ABOUT_QUERY, params: { lang }, tags: ['about'] })

export const getSettings = (lang: Locale) =>
  sanityFetch<Settings>({ query: SETTINGS_QUERY, params: { lang }, tags: ['settings'] })

export async function getProjects(start: number, end: number, lang: Locale): Promise<ProjectsPage> {
  const [items, total] = await Promise.all([
    sanityFetch<Project[]>({
      query: projectsQuery(start, end),
      params: { lang },
      tags: ['project'],
    }),
    sanityFetch<number>({ query: PROJECTS_COUNT_QUERY, tags: ['project'] }),
  ])
  return { items, total }
}
