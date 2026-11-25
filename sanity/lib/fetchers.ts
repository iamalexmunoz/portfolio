import { sanityFetch } from './client'
import {
  ABOUT_QUERY,
  HOME_QUERY,
  PROJECTS_COUNT_QUERY,
  SETTINGS_QUERY,
  projectsQuery,
} from './queries'
import type { About, Home, Project, ProjectsPage, Settings } from './types'

export const getHome = () => sanityFetch<Home>({ query: HOME_QUERY, tags: ['home'] })

export const getAbout = () => sanityFetch<About>({ query: ABOUT_QUERY, tags: ['about'] })

export const getSettings = () =>
  sanityFetch<Settings>({ query: SETTINGS_QUERY, tags: ['settings'] })

export async function getProjects(start: number, end: number): Promise<ProjectsPage> {
  const [items, total] = await Promise.all([
    sanityFetch<Project[]>({ query: projectsQuery(start, end), tags: ['project'] }),
    sanityFetch<number>({ query: PROJECTS_COUNT_QUERY, tags: ['project'] }),
  ])
  return { items, total }
}
