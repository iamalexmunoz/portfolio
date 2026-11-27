'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { colorInput } from '@sanity/color-input'
import { caESLocale } from '@sanity/locale-ca-es'
import { apiVersion, dataset, projectId } from './sanity/env'
import { schemaTypes, singletonTypes } from './sanity/schemas'
import { structure } from './sanity/structure'

const singletonActions = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Alex Muñoz Papaseit',
  basePath: '/studio',
  projectId,
  dataset,
  plugins: [
    structureTool({ structure, title: 'Contingut' }),
    colorInput(),
    visionTool({ defaultApiVersion: apiVersion, title: 'Consultes' }),
    // Interfície de l'Studio en català
    caESLocale({ title: 'Català' }),
  ],
  // Només català: l'Studio s'obre sempre en català, sigui quin sigui l'idioma del navegador
  i18n: {
    locales: (prev) => prev.filter((locale) => locale.id === 'ca-ES'),
  },
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({ action }) => action && singletonActions.has(action))
        : input,
  },
})
