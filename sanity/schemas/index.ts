import { about, home, project, settings } from './documents'
import {
  clientLink,
  credit,
  imageWithAlt,
  localeRichText,
  localeString,
  localeText,
  richText,
} from './objects'

export const schemaTypes = [
  home,
  project,
  about,
  settings,
  imageWithAlt,
  richText,
  localeString,
  localeText,
  localeRichText,
  credit,
  clientLink,
]

/** Documentos únicos: se editan desde la estructura, no se pueden crear ni duplicar. */
export const singletonTypes = new Set(['home', 'about', 'settings'])
