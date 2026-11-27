import { defineArrayMember, defineField, defineType } from 'sanity'
import { ImageIcon } from '@sanity/icons/Image'
import { LinkIcon } from '@sanity/icons/Link'

// Tots els textos visibles a l'Studio (títols, descripcions, validacions) són en català.

/** Imatge amb text alternatiu i punt d'interès (hotspot). */
export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Imatge',
  type: 'image',
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Text alternatiu',
      type: 'string',
      description: 'Descripció breu de la imatge per a lectors de pantalla i buscadors.',
      validation: (rule) => rule.required().warning('Afegeix un text alternatiu'),
    }),
    defineField({
      name: 'caption',
      title: 'Peu d’imatge',
      type: 'string',
    }),
  ],
})

/** Text enriquit senzill (paràgrafs, negreta, cursiva i enllaços). */
export const richText = defineType({
  name: 'richText',
  title: 'Text enriquit',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{ title: 'Normal', value: 'normal' }],
      lists: [],
      marks: {
        decorators: [
          { title: 'Negreta', value: 'strong' },
          { title: 'Cursiva', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Enllaç',
            type: 'object',
            icon: LinkIcon,
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                validation: (rule) =>
                  rule
                    .uri({ scheme: ['http', 'https', 'mailto', 'tel'] })
                    .error('Ha de començar per http://, https://, mailto: o tel:'),
              }),
            ],
          }),
        ],
      },
    }),
  ],
})

/*
 * Textos traduïbles: cadascun guarda una versió en anglès (`en`, la principal) i una altra en
 * català (`ca`). Si falta el català, la web mostra l'anglès.
 */
const localeFields = (type: 'string' | 'text' | 'richText') => [
  defineField({ name: 'en', title: 'EN · Anglès', type }),
  defineField({ name: 'ca', title: 'CA · Català', type }),
]

export const localeString = defineType({
  name: 'localeString',
  title: 'Text (EN / CA)',
  type: 'object',
  options: { columns: 2 },
  fields: localeFields('string'),
})

export const localeText = defineType({
  name: 'localeText',
  title: 'Text llarg (EN / CA)',
  type: 'object',
  fields: localeFields('text'),
})

export const localeRichText = defineType({
  name: 'localeRichText',
  title: 'Text enriquit (EN / CA)',
  type: 'object',
  fields: localeFields('richText'),
})

/** Validació per a camps traduïbles obligatoris: l'anglès és obligatori; el català, recomanat. */
export const requireEnglish = (value: unknown) => {
  const v = value as { en?: unknown; ca?: unknown } | undefined
  const empty = (x: unknown) =>
    x == null || (typeof x === 'string' && !x.trim()) || (Array.isArray(x) && !x.length)
  if (empty(v?.en)) return 'Falta el text en anglès (EN)'
  return true
}

/** Parella etiqueta / nom (amb enllaç opcional): "Estudi · Phantasia", "Foto de · Salva López". */
export const credit = defineType({
  name: 'credit',
  title: 'Crèdit',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Etiqueta',
      type: 'localeString',
      description: 'Client, Estudi, Codi, Rol, Any, Foto de… (EN / CA)',
      validation: (rule) => rule.custom(requireEnglish),
    }),
    defineField({
      name: 'name',
      title: 'Nom',
      type: 'localeString',
      description: 'Noms propis: n’hi ha prou amb l’EN (també es fa servir en català).',
      validation: (rule) => rule.custom(requireEnglish),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      description: 'Opcional: el nom es converteix en enllaç.',
      validation: (rule) =>
        rule
          .uri({ scheme: ['http', 'https', 'mailto'] })
          .error('Ha de començar per http://, https:// o mailto:'),
    }),
  ],
  preview: {
    select: { labelCa: 'label.ca', labelEn: 'label.en', nameCa: 'name.ca', nameEn: 'name.en' },
    prepare: ({ labelCa, labelEn, nameCa, nameEn }) => ({
      title: `${labelCa ?? labelEn ?? ''}: ${nameCa ?? nameEn ?? ''}`,
    }),
  },
})

/** Client o col·laborador de l'About: nom i enllaç opcional a la seva web. */
export const clientLink = defineType({
  name: 'clientLink',
  title: 'Client',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Nom',
      type: 'string',
      validation: (rule) => rule.required().error('Escriu el nom'),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      description: 'Opcional: la seva web (s’obre en una pestanya nova).',
      validation: (rule) =>
        rule.uri({ scheme: ['http', 'https'] }).error('Ha de començar per http:// o https://'),
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'url' },
  },
})
