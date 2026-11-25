import { about, home, project, settings } from './documents'
import { externalLink, imageWithAlt, richText } from './objects'

export const schemaTypes = [home, project, about, settings, imageWithAlt, richText, externalLink]

/** Documentos únicos: se editan desde la estructura, no se pueden crear ni duplicar. */
export const singletonTypes = new Set(['home', 'about', 'settings'])
