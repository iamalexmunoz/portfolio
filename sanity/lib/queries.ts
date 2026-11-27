import { defineQuery } from 'next-sanity'

const imageFields = /* groq */ `
  asset->{ _id, url, metadata { lqip, dimensions } },
  alt,
  caption,
  hotspot,
  crop
`

/**
 * Campo traducible ({ en, ca }) en el idioma $lang; si falta, en inglés.
 * `t("bio")` → `coalesce(bio[$lang], bio.en)`
 */
const t = (field: string) => /* groq */ `coalesce(${field}[$lang], ${field}.en)`

/** Crédito "etiqueta: nombre" con los dos textos traducidos. */
const creditFields = /* groq */ `
  "label": ${t('label')},
  "name": ${t('name')},
  url
`

export const HOME_QUERY = defineQuery(/* groq */ `
  *[_type == "home" && _id == "home"][0]{
    "tagline": ${t('tagline')},
    "worksLabel": ${t('worksLabel')},
    "updatedAt": *[_type == "project"] | order(_updatedAt desc)[0]._updatedAt
  }
`)

export const ABOUT_QUERY = defineQuery(/* groq */ `
  *[_type == "about" && _id == "about"][0]{
    "label": ${t('label')},
    "bio": ${t('bio')},
    "services": services[]{ "text": ${t('@')} }.text,
    "clientsLabel": ${t('clientsLabel')},
    clients[]{ _key, name, url },
    portrait { ${imageFields} },
    portraitCredit { ${creditFields} },
    "footerNote": ${t('footerNote')},
    siteCredit { ${creditFields} }
  }
`)

export const SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_type == "settings" && _id == "settings"][0]{
    title,
    "description": ${t('description')},
    ogImage { ${imageFields} },
    phone,
    email
  }
`)

export const PROJECTS_COUNT_QUERY = defineQuery(/* groq */ `
  count(*[_type == "project" && defined(slug.current)])
`)

/**
 * Los límites del slice deben ser números constantes en GROQ:
 * se validan aquí y se interpolan en la query.
 */
export function projectsQuery(start: number, end: number) {
  const s = Math.max(0, Math.floor(start))
  const e = Math.max(s, Math.floor(end))
  return /* groq */ `
    *[_type == "project" && defined(slug.current)]
    | order(orderRank asc, _createdAt asc) [${s}...${e}]{
      _id,
      title,
      "slug": slug.current,
      "description": ${t('description')},
      credits[]{ _key, ${creditFields} },
      link,
      "backgroundType": coalesce(backgroundType, "image"),
      "backgroundColor": backgroundColor.hex,
      background { ${imageFields} },
      "backgroundVideo": backgroundVideo.asset->{ url, mimeType },
      backgroundPoster { ${imageFields} },
      "screenType": coalesce(screenType, "image"),
      screen { ${imageFields} },
      "screenVideo": screenVideo.asset->{ url, mimeType },
      screenPoster { ${imageFields} }
    }
  `
}
