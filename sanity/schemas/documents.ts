import { defineArrayMember, defineField, defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
import { HomeIcon } from '@sanity/icons/Home'
import { UserIcon } from '@sanity/icons/User'
import { CogIcon } from '@sanity/icons/Cog'
import { ProjectsIcon } from '@sanity/icons/Projects'

// Tots els textos visibles a l'Studio (títols, descripcions, validacions) són en català.
// Els noms dels camps (`name`) es mantenen en anglès perquè són els que fa servir el codi.

export const home = defineType({
  name: 'home',
  title: 'Inici',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'tagline',
      title: 'Frase de presentació',
      type: 'localeString',
      description:
        'Frase al costat del nom, p. ex. "Dissenyador digital establert a Barcelona, treballant arreu del món."',
    }),
    defineField({
      name: 'worksLabel',
      title: 'Títol de la llista de projectes',
      type: 'localeString',
      initialValue: { en: 'Selected projects', ca: 'Projectes seleccionats' },
    }),
  ],
  preview: { prepare: () => ({ title: 'Inici' }) },
})

export const project = defineType({
  name: 'project',
  title: 'Projecte',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    { name: 'content', title: 'Contingut', default: true },
    { name: 'media', title: 'Imatges i vídeo' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Títol',
      type: 'string',
      group: 'content',
      description: 'Igual en els dos idiomes (normalment és un nom propi).',
      validation: (rule) => rule.required().error('Escriu el títol'),
    }),
    defineField({
      name: 'slug',
      title: 'Identificador (slug)',
      type: 'slug',
      group: 'content',
      description:
        'Es fa servir com a àncora (#slug) dins de la pàgina. Prem "Genera" per crear-lo a partir del títol.',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required().error('Genera l’identificador'),
    }),
    defineField({
      name: 'description',
      title: 'Descripció',
      type: 'localeRichText',
      group: 'content',
    }),
    defineField({
      name: 'credits',
      title: 'Crèdits',
      type: 'array',
      group: 'content',
      description: 'Files de la fitxa: Client, Estudi, Codi, Rol, Any…',
      of: [defineArrayMember({ type: 'credit' })],
    }),
    defineField({
      name: 'link',
      title: 'Enllaç',
      type: 'url',
      group: 'content',
      description: 'Es mostra sense "https://" a la fila "Enllaç".',
      validation: (rule) =>
        rule.uri({ scheme: ['http', 'https'] }).error('Ha de començar per http:// o https://'),
    }),
    // Fons del bloc de la dreta: color, imatge o vídeo
    defineField({
      name: 'backgroundType',
      title: 'Tipus de fons',
      type: 'string',
      group: 'media',
      fieldset: 'background',
      options: {
        list: [
          { title: 'Color', value: 'color' },
          { title: 'Imatge', value: 'image' },
          { title: 'Vídeo', value: 'video' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
      validation: (rule) => rule.required().error('Tria el tipus de fons'),
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Color',
      type: 'color',
      group: 'media',
      fieldset: 'background',
      options: { disableAlpha: true },
      hidden: ({ parent }) => parent?.backgroundType !== 'color',
      validation: (rule) =>
        rule.custom((value, { parent }) =>
          (parent as { backgroundType?: string })?.backgroundType === 'color' && !value
            ? 'Tria un color'
            : true,
        ),
    }),
    defineField({
      name: 'background',
      title: 'Imatge de fons',
      type: 'imageWithAlt',
      group: 'media',
      fieldset: 'background',
      description: 'Foto que omple el bloc de la dreta.',
      // Sense tipus (projectes antics) compta com a imatge
      hidden: ({ parent }) => (parent?.backgroundType ?? 'image') !== 'image',
      validation: (rule) =>
        rule.custom((value, { parent }) =>
          ((parent as { backgroundType?: string })?.backgroundType ?? 'image') === 'image' &&
          !(value as { asset?: unknown } | undefined)?.asset
            ? 'Puja una imatge'
            : true,
        ),
    }),
    defineField({
      name: 'backgroundVideo',
      title: 'Vídeo de fons',
      type: 'file',
      group: 'media',
      fieldset: 'background',
      description:
        'MP4 (H.264) o WebM. Es reprodueix en bucle i sense so. Millor per sota de ~15 MB.',
      options: { accept: 'video/mp4,video/webm' },
      hidden: ({ parent }) => parent?.backgroundType !== 'video',
      validation: (rule) =>
        rule.custom((value, { parent }) =>
          (parent as { backgroundType?: string })?.backgroundType === 'video' && !value?.asset
            ? 'Puja un vídeo'
            : true,
        ),
    }),
    defineField({
      name: 'backgroundPoster',
      title: 'Imatge de càrrega del vídeo',
      type: 'imageWithAlt',
      group: 'media',
      fieldset: 'background',
      description: 'Opcional: imatge que es veu mentre es carrega el vídeo.',
      hidden: ({ parent }) => parent?.backgroundType !== 'video',
    }),
    // Pantalla centrada damunt del fons (16:10): imatge o vídeo amb controls. Opcional.
    defineField({
      name: 'screenType',
      title: 'Tipus de pantalla',
      type: 'string',
      group: 'media',
      fieldset: 'screen',
      options: {
        list: [
          { title: 'Imatge', value: 'image' },
          { title: 'Vídeo', value: 'video' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
    }),
    defineField({
      name: 'screen',
      title: 'Imatge de la pantalla',
      type: 'imageWithAlt',
      group: 'media',
      fieldset: 'screen',
      description: 'Captura de pantalla 16:10. Opcional: sense ella només es veu el fons.',
      // Sense tipus (projectes antics) compta com a imatge
      hidden: ({ parent }) => (parent?.screenType ?? 'image') !== 'image',
    }),
    defineField({
      name: 'screenVideo',
      title: 'Vídeo de la pantalla',
      type: 'file',
      group: 'media',
      fieldset: 'screen',
      description:
        'MP4 (H.264) o WebM, 16:10. Comença en bucle i sense so; té controls propis (play, so, barra de progrés i pantalla completa).',
      options: { accept: 'video/mp4,video/webm' },
      hidden: ({ parent }) => parent?.screenType !== 'video',
      validation: (rule) =>
        rule.custom((value, { parent }) =>
          (parent as { screenType?: string })?.screenType === 'video' &&
          !(value as { asset?: unknown } | undefined)?.asset
            ? 'Puja un vídeo'
            : true,
        ),
    }),
    defineField({
      name: 'screenPoster',
      title: 'Imatge de càrrega del vídeo',
      type: 'imageWithAlt',
      group: 'media',
      fieldset: 'screen',
      description: 'Opcional: imatge que es veu mentre es carrega el vídeo.',
      hidden: ({ parent }) => parent?.screenType !== 'video',
    }),
    // Ordre de la pàgina: es canvia arrossegant a la llista "Projectes" de l'Studio.
    // Els projectes nous s'afegeixen al final.
    orderRankField({ type: 'project' }),
  ],
  fieldsets: [
    { name: 'background', title: 'Fons', options: { collapsible: false } },
    { name: 'screen', title: 'Pantalla', options: { collapsible: false } },
  ],
  orderings: [{ ...orderRankOrdering, title: 'Ordre de la pàgina' }],
  preview: {
    select: { title: 'title', image: 'background', poster: 'backgroundPoster', screen: 'screen' },
    prepare: ({ title, image, poster, screen }) => ({ title, media: image ?? poster ?? screen }),
  },
})

export const about = defineType({
  name: 'about',
  title: 'Sobre mi',
  type: 'document',
  icon: UserIcon,
  groups: [
    { name: 'content', title: 'Contingut', default: true },
    { name: 'footer', title: 'Peu de pàgina' },
  ],
  fields: [
    defineField({
      name: 'label',
      title: 'Títol de la secció',
      type: 'localeString',
      group: 'content',
      initialValue: { en: 'About', ca: 'Sobre mi' },
    }),
    defineField({
      name: 'bio',
      title: 'Biografia',
      type: 'localeRichText',
      group: 'content',
    }),
    defineField({
      name: 'services',
      title: 'Serveis',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'localeString' })],
    }),
    defineField({
      name: 'clientsLabel',
      title: 'Títol de la llista de clients',
      type: 'localeString',
      group: 'content',
      initialValue: {
        en: 'Clients, friends & collaborators',
        ca: 'Clients, amics i col·laboradors',
      },
    }),
    defineField({
      name: 'clients',
      title: 'Clients, amics i col·laboradors',
      type: 'array',
      group: 'content',
      description: 'Nom (igual en els dos idiomes) i, si es vol, enllaç a la seva web.',
      of: [defineArrayMember({ type: 'clientLink' })],
    }),
    defineField({
      name: 'portrait',
      title: 'Retrat',
      type: 'imageWithAlt',
      group: 'content',
    }),
    defineField({
      name: 'portraitCredit',
      title: 'Peu del retrat',
      type: 'credit',
      group: 'content',
      description: 'P. ex. "Foto de" + "Salva López".',
    }),
    defineField({
      name: 'footerNote',
      title: 'Text central del peu',
      type: 'localeString',
      group: 'footer',
    }),
    defineField({
      name: 'siteCredit',
      title: 'Crèdit de la web',
      type: 'credit',
      group: 'footer',
      description: 'Text de la dreta del peu, p. ex. "Codi de" + "Jordi Garreta <3".',
    }),
  ],
  preview: { prepare: () => ({ title: 'Sobre mi' }) },
})

export const settings = defineType({
  name: 'settings',
  title: 'Configuració',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'site', title: 'Web', default: true },
    { name: 'contact', title: 'Contacte' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Nom / títol de la web',
      type: 'string',
      group: 'site',
      validation: (rule) => rule.required().error('Escriu el nom'),
    }),
    defineField({
      name: 'description',
      title: 'Descripció per a buscadors (SEO)',
      type: 'localeText',
      group: 'site',
      description: 'Es mostra als resultats de Google i en compartir l’enllaç.',
      validation: (rule) =>
        rule.custom((value) => {
          const v = value as { en?: string; ca?: string } | undefined
          const long = [v?.en, v?.ca].some((t) => (t?.length ?? 0) > 160)
          return long ? { message: 'Millor per sota de 160 caràcters', level: 'warning' } : true
        }),
    }),
    defineField({
      name: 'ogImage',
      title: 'Imatge per compartir (Open Graph)',
      type: 'image',
      group: 'site',
      description: 'Imatge que surt en compartir la web a xarxes o missatgeria (1200 × 630).',
    }),
    defineField({
      name: 'phone',
      title: 'Telèfon',
      type: 'string',
      group: 'contact',
    }),
    defineField({
      name: 'email',
      title: 'Correu electrònic',
      type: 'string',
      group: 'contact',
      description: 'En fer-hi clic, es copia al porta-retalls.',
      validation: (rule) => rule.email().error('Ha de ser una adreça de correu vàlida'),
    }),
  ],
  preview: { prepare: () => ({ title: 'Configuració' }) },
})
