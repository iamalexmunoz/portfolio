# Alex Muñoz Papaseit — Portfolio

Web d'una sola pàgina per a l'Alex Muñoz Papaseit, feta amb **Next.js (App Router)**, **Sanity** com a CMS, **SCSS** (sense Tailwind), **GSAP** i **Lenis**. Disseny: Figma _GM-Portfolios_ (frame "Home").

## Com funciona

Tot és en una sola pàgina per idioma: **`/en`** i **`/ca`** (vegeu [Idiomes](#idiomes-en--ca)):

1. **Inici** (`components/sections/Hero.tsx`): nom · descripció · hora de Barcelona en directe, centrat a la pantalla; a baix, "Projectes seleccionats" i "Última actualització" (mes de l'últim projecte editat). L'inici, cada projecte i el Sobre mi ocupen una pantalla (`100svh`); la imatge del projecte omple l'alçada disponible (`$section-padding` a dalt i a baix). El Sobre mi creix si el contingut no hi cap.
2. **Projectes** un darrere l'altre amb _scroll infinit_ (`components/sections/ProjectsFeed.tsx`). La primera tanda es renderitza al servidor; la resta es demana a `/api/projects?start=&end=&lang=` quan el sentinella s'acosta al viewport (mida de la tanda a `lib/scroll.ts → PROJECTS_PAGE_SIZE`). Cada projecte: fitxa a l'esquerra (número, títol, descripció, crèdits, enllaç) i, a la dreta, el fons amb la pantalla centrada (`ProjectItem.tsx`).
3. **Sobre mi** a pantalla completa (`components/sections/About.tsx`): biografia, contacte (el correu es copia en fer-hi clic), serveis, clients (amb enllaç a la seva web), retrat i peu. Apareix quan ja s'han carregat tots els projectes.
4. **Bucle infinit**: després del Sobre mi torna l'inici. Quan ja està tot carregat, s'afegeix al final una còpia de la primera pantalla (inici + començament del primer projecte) de l'alçada exacta del viewport (`LoopClone.tsx`) i Lenis passa a `infinite: true` (`components/layout/SmoothScroll.tsx`), de manera que el salt al principi no es veu. També funciona cap amunt.

Els projectes no tenen pàgina pròpia: cadascun té una àncora `#slug`.

L'Studio de Sanity està integrat a **`/studio`** (té el seu propi layout arrel, `app/studio/layout.tsx`).

## Idiomes (EN / CA)

- **Rutes**: `app/(site)/[lang]/` és el layout arrel de la web (`<html lang>`), generat per a `en` i `ca` (`lib/i18n.ts → LOCALES`). `proxy.ts` redirigeix les URL sense idioma (p. ex. `/`) a l'últim idioma triat (galeta `NEXT_LOCALE`) o al del navegador; per defecte, anglès. Les URL que no existeixen van a `app/global-not-found.tsx`.
- **Selector** "EN / CA" a dalt a la dreta de l'inici (`components/ui/LanguageSwitcher.tsx`).
- **Contingut**: a Sanity, cada text té dues caselles, **EN** i **CA** (tipus `localeString`, `localeText` i `localeRichText` a `sanity/schemas/objects.ts`). L'anglès és obligatori on el camp ho és; si falta el català, la web mostra l'anglès (`coalesce(camp[$lang], camp.en)` a `sanity/lib/queries.ts`). Els noms propis (títols de projecte, clients, nom) són un sol camp.
- **Textos fixos** de la interfície (etiquetes, controls del vídeo, avisos…) al diccionari de `lib/i18n.ts`; als components de client es llegeixen amb `useI18n()`.
- **SEO**: `hreflang` per a `/en` i `/ca` (+ `x-default`) i sitemap amb totes dues versions.

## Posar-ho en marxa

```bash
nvm use          # Node 24
npm install
cp .env.example .env.local   # i omple els valors
npm run dev
```

- Web: http://localhost:3000 (redirigeix a `/en` o `/ca`)
- Studio: http://localhost:3000/studio

### Tipografia

El disseny fa servir **Ronzino Medium** (Collletttivo), a `public/fonts/`:

- `Ronzino-Medium.woff2`: tot el text (es precarrega a `app/(site)/[lang]/layout.tsx`).
- `Ronzino-MediumOblique.woff2` i `Ronzino-Bold.woff2`: només per a la cursiva i la negreta del text enriquit; el navegador no les descarrega si no es fan servir.

El `@font-face` és a `styles/globals.scss` (amb `ss05` i `ss06` activats, com al Figma). La resta de variants (inclosos els .otf) són fora del repositori, a la carpeta `fonts/` del projecte.

## Scripts

| Script              | Què fa                                      |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Servidor de desenvolupament                 |
| `npm run build`     | Build de producció                          |
| `npm run lint`      | ESLint (configuració de Next + Prettier)    |
| `npm run typecheck` | Genera els tipus de les rutes i passa `tsc` |
| `npm run format`    | Prettier a tot el projecte                  |

## Variables d'entorn

| Variable                        | Descripció                               |
| ------------------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | ID del projecte de Sanity (`g0y5txlz`)   |
| `NEXT_PUBLIC_SANITY_DATASET`    | Dataset (`production`)                   |
| `SANITY_API_READ_TOKEN`         | Token de lectura (només servidor)        |
| `SANITY_REVALIDATE_SECRET`      | Secret del webhook de revalidació        |
| `NEXT_PUBLIC_SITE_URL`          | URL pública (metadades, robots, sitemap) |

## Contingut (Sanity)

Els textos són traduïbles (**EN / CA**, vegeu [Idiomes](#idiomes-en--ca)). A l'Studio hi ha quatre apartats:

- **Inici** (document únic): frase al costat del nom i títol de la llista de projectes.
- **Projectes**: títol, identificador (slug), descripció, crèdits (Client, Estudi, Codi, Rol, Any… com a parelles etiqueta/valor amb enllaç opcional), enllaç, fons (**color** amb selector, **imatge** o **vídeo** en bucle amb imatge de càrrega opcional) i pantalla 16:10 opcional (**imatge** o **vídeo** amb controls pixelats). **L'ordre es canvia arrossegant** a la llista "Projectes" de l'Studio (plugin `@sanity/orderable-document-list`, camp ocult `orderRank`); els nous s'afegeixen al final. Si algun projecte surt desordenat, feu servir "Reset Order" al menú de la llista.
- **Sobre mi** (document únic): títol de la secció, biografia, serveis, clients amb enllaç opcional a la seva web (+ el seu títol), retrat amb peu ("Foto de …"), text central del peu i crèdit de la dreta ("Codi de …").
- **Configuració** (document únic): nom (es fa servir com a títol de la web), descripció per a buscadors, imatge per compartir, telèfon i correu.

**L'Studio és en català**: la interfície fa servir `@sanity/locale-ca-es` (únic idioma disponible, vegeu `i18n` a `sanity.config.ts`) i tots els títols, descripcions i validacions dels esquemes i del menú són en català. Alguns textos fixos del mateix Sanity o dels plugins no es poden traduir i surten en anglès (la pantalla d'inici de sessió, "Reset Order" de la llista ordenable).

Esquemes a `sanity/schemas/`, estructura de l'Studio a `sanity/structure.ts`, consultes a `sanity/lib/queries.ts`.

### Memòria cau i revalidació

Les consultes fan servir la memòria cau de Next amb etiquetes (`home`, `project`, `about`, `settings`) i un `revalidate` d'1 h com a xarxa de seguretat. En desenvolupament no es desa a la memòria cau.

Perquè els canvis surtin a l'instant a producció, creeu un webhook a [sanity.io/manage](https://www.sanity.io/manage) → API → Webhooks:

- URL: `https://<domini>/api/revalidate`
- Trigger: create, update, delete
- Projection: `{_type}`
- Secret: el mateix valor que `SANITY_REVALIDATE_SECRET`

## Estils

SCSS amb CSS Modules. Base a `styles/`:

- `_variables.scss`: colors (variables CSS per al mode clar/fosc), font, retícula (6 columnes, 15 px de marge i separació), espaiats i breakpoints.
- `_mixins.scss`: `mq()` mobile-first, `container`, `fullscreen`, `grid` (6 columnes a partir de tauleta, 2 al mòbil), `hover`…
- `_typography.scss`: l'únic estil de text (15/20) i els hovers.
- `globals.scss`: `@font-face`, temes clar/fosc i reset mínim.

Als mòduls: `@use '../../styles/mixins' as *;`

## Animació i interacció

GSAP es registra un sol cop a `lib/gsap.ts` (importeu-lo sempre des d'aquí). Lenis va sincronitzat amb el ticker de GSAP i ScrollTrigger (`components/layout/SmoothScroll.tsx`) i respecta `prefers-reduced-motion`.

### Vídeo de la pantalla amb controls pixelats (`components/ui/VideoControls.tsx`)

La pantalla de cada projecte pot ser una imatge o un vídeo. El vídeo comença en bucle i sense so, i té controls propis amb icones de mapa de bits (`PixelIcon.tsx`): play/pausa (també amb un clic al vídeo), temps, barra de progrés de 40 blocs (clic, arrossegar o fletxes per moure-s'hi), so i pantalla completa. Es mostren en pausa, en passar-hi el ratolí o amb el focus del teclat (en pantalles tàctils, sempre). Si l'usuari el pausa, el vídeo ja no es reprèn sol en tornar a entrar a la pantalla.

### Mode clar / fosc (`components/ui/ThemeToggle.tsx`)

Botó a dalt a l'esquerra de l'inici amb icona pixelada (sol en mode clar, lluna en mode fosc). El clar és el del disseny; el fosc l'inverteix (fons negre, text blanc). Els colors són variables CSS a `styles/globals.scss` (`:root[data-theme='dark']`). L'elecció es desa a `localStorage`; si no n'hi ha, es fa servir la preferència del sistema. Un script en línia (`lib/theme.ts`) fixa el tema abans del primer pintat perquè no parpellegi. En prémer el botó, els colors canvien amb una transició suau de 0,6 s (classe temporal `.theme-transition` a `<html>`; instantani amb "reduir el moviment").

### Rastre pixelat a l'inici (`components/ui/PixelTrail.tsx`)

En moure el ratolí o lliscar el dit per l'inici s'encenen píxels de 15 px (`CELL`, la retícula del disseny) que s'apaguen a salts en 0,7 s (`LIFE`, `FADE_LEVELS`). Es pinten en blanc amb `mix-blend-mode: difference`: negre sobre el fons i text invertit on el trepitgen. Funciona amb ratolí i en pantalles tàctils (esdeveniments `touch`, que continuen arribant mentre es fa scroll); desactivat amb "reduir el moviment"; el canvas només s'anima mentre queden píxels encesos. El rastre és compartit entre l'inici i la seva còpia del final del bucle (posicions relatives a l'inici, esdeveniments escoltats a `window`), de manera que en saltar d'una a l'altra no es talla.

### Imatges i vídeos que es despixelen (`components/ui/PixelMedia.tsx`)

Totes les imatges i vídeos dels projectes i el retrat arriben molt pixelats i es van definint amb el scroll (els vídeos es redibuixen fotograma a fotograma mentre estan pixelats, i es pausen fora de la pantalla):

- La imatge es dibuixa en un `<canvas>` reduïda a pocs blocs i ampliada sense suavitzat. Un ScrollTrigger amb `scrub` va des que el bloc treu el cap per baix fins que la seva part de dalt arriba al 22% del viewport (`END_AT`). El nombre de blocs creix de manera geomètrica i contínua, de `MIN_BLOCKS` (6) fins a blocs de `SHARP_BLOCK_PX` (1,5 px). La imatge real és sempre a sota i, des del 70% del recorregut (`FADE_FROM`), el canvas es fon fins a desaparèixer: així no hi ha salt encara que el canvas i la imatge no siguin idèntics (nitidesa, perfil de color). En tornar cap amunt es pixela de nou.
- Perquè cada bloc sigui el color mitjà real (i no parpellegi), la imatge es redueix per meitats en una piràmide que es calcula un sol cop (~10 ms); cada fotograma només copia el nivell adequat (~0,4 ms). Amb vídeo, la piràmide es refà a cada fotograma a partir d'una versió petita.
- La imatge sempre es dibuixa sencera i s'enquadra al destí (com `object-fit: cover`). No es retalla a l'origen perquè, amb `srcset` en pantalles d'alta densitat, `naturalWidth` ve corregit per la densitat i el retall agafaria només una cantonada ampliada.
- El fons i la pantalla d'un projecte fan servir el mateix bloc com a referència (`data-pixel-trigger`); la pantalla acaba una mica més tard (`lag`).
- Amb "reduir el moviment", sense JS o a la còpia del bucle infinit es veu la imatge normal.

## Desplegament

Pensat per a Vercel: importeu el repositori, afegiu-hi les variables d'entorn i afegiu el domini de producció als **CORS origins** de Sanity (amb credencials) perquè funcioni l'Studio.
