/**
 * Idiomas de la web. El inglés es el principal (y el de respaldo si falta una traducción).
 * Las rutas son /en y /ca; `proxy.ts` redirige "/" al idioma del visitante.
 */
export const LOCALES = ['en', 'ca'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'
/** Cookie con el último idioma elegido (la lee proxy.ts al entrar por "/"). */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', ca: 'Català' }

/** Para Intl (fechas, horas). */
export const INTL_LOCALE: Record<Locale, string> = { en: 'en-US', ca: 'ca-ES' }

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Textos fijos de la interfaz (los textos de contenido vienen de Sanity en los dos idiomas). */
const dictionaries = {
  en: {
    intro: 'Intro',
    works: 'Works',
    selectedProjects: 'Selected projects',
    lastUpdated: (date: string) => `Last updated ${date}`,
    link: 'Link',
    about: 'About',
    contact: 'Contact',
    services: 'Services',
    clients: 'Clients, friends & collaborators',
    copyToClipboard: 'copy to clipboard',
    copied: 'copied!',
    allRightsReserved: 'All rights reserved.',
    loading: 'Loading…',
    retry: 'Couldn’t load more. Retry',
    noProjects: 'No projects yet.',
    language: 'Language',
    theme: { toDark: 'Switch to dark mode', toLight: 'Switch to light mode' },
    video: {
      play: 'Play',
      pause: 'Pause',
      playTitle: (title: string) => `Play ${title}`,
      pauseTitle: (title: string) => `Pause ${title}`,
      unmute: 'Turn sound on',
      mute: 'Mute',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      progress: 'Video progress',
      timeOf: (current: string, total: string) => `${current} of ${total}`,
    },
  },
  ca: {
    intro: 'Inici',
    works: 'Projectes',
    selectedProjects: 'Projectes seleccionats',
    lastUpdated: (date: string) => `Última actualització: ${date}`,
    link: 'Enllaç',
    about: 'Sobre mi',
    contact: 'Contacte',
    services: 'Serveis',
    clients: 'Clients, amics i col·laboradors',
    copyToClipboard: 'copia al porta-retalls',
    copied: 'copiat!',
    allRightsReserved: 'Tots els drets reservats.',
    loading: 'Carregant…',
    retry: 'No s’han pogut carregar més. Torna-ho a provar',
    noProjects: 'Encara no hi ha projectes.',
    language: 'Idioma',
    theme: { toDark: 'Activa el mode fosc', toLight: 'Activa el mode clar' },
    video: {
      play: 'Reprodueix',
      pause: 'Pausa',
      playTitle: (title: string) => `Reprodueix ${title}`,
      pauseTitle: (title: string) => `Pausa ${title}`,
      unmute: 'Activa el so',
      mute: 'Silencia',
      fullscreen: 'Pantalla completa',
      exitFullscreen: 'Surt de la pantalla completa',
      progress: 'Progrés del vídeo',
      timeOf: (current: string, total: string) => `${current} de ${total}`,
    },
  },
} satisfies Record<Locale, unknown>

export type Dictionary = (typeof dictionaries)['en']

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
