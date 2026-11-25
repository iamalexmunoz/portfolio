import { defineQuery } from 'next-sanity'

const imageFields = /* groq */ `
  asset->{ _id, url, metadata { lqip, dimensions } },
  alt,
  caption,
  hotspot,
  crop
`

export const HOME_QUERY = defineQuery(/* groq */ `
  *[_type == "home" && _id == "home"][0]{
    heading,
    intro,
    media { ${imageFields} }
  }
`)

export const ABOUT_QUERY = defineQuery(/* groq */ `
  *[_type == "about" && _id == "about"][0]{
    heading,
    body,
    portrait { ${imageFields} },
    email,
    links[]{ _key, label, url }
  }
`)

export const SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_type == "settings" && _id == "settings"][0]{
    title,
    description,
    ogImage { ${imageFields} }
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
    | order(sortOrder asc, _createdAt desc) [${s}...${e}]{
      _id,
      title,
      "slug": slug.current,
      client,
      year,
      disciplines,
      description,
      cover { ${imageFields} },
      gallery[]{ _key, ${imageFields} }
    }
  `
}
