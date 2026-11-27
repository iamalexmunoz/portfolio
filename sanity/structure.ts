import type { StructureResolver } from 'sanity/structure'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'
import { HomeIcon } from '@sanity/icons/Home'
import { UserIcon } from '@sanity/icons/User'
import { CogIcon } from '@sanity/icons/Cog'
import { ProjectsIcon } from '@sanity/icons/Projects'

/** Menú de l'Studio (en català). */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Contingut')
    .items([
      S.listItem()
        .title('Inici')
        .icon(HomeIcon)
        .child(S.document().schemaType('home').documentId('home').title('Inici')),
      // Llista amb arrossegar i deixar anar: l'ordre d'aquí és l'ordre de la web
      orderableDocumentListDeskItem({
        type: 'project',
        title: 'Projectes',
        icon: ProjectsIcon,
        S,
        context,
      }),
      S.listItem()
        .title('Sobre mi')
        .icon(UserIcon)
        .child(S.document().schemaType('about').documentId('about').title('Sobre mi')),
      S.divider(),
      S.listItem()
        .title('Configuració')
        .icon(CogIcon)
        .child(S.document().schemaType('settings').documentId('settings').title('Configuració')),
    ])
