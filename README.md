# Alex Muñoz Papaseit — Portfolio

Web de una sola página para Alex Muñoz Papaseit, hecha con **Next.js (App Router)**, **Sanity** como CMS, **SCSS** (sin Tailwind), **GSAP** y **Lenis**. Diseño: Figma _GM-Portfolios_ (frame "Home").

## Cómo funciona

Todo vive en una sola página por idioma: **`/en`** y **`/ca`** (ver [Idiomas](#idiomas-en--ca)):

1. **Home** (`components/sections/Hero.tsx`): nombre · descripción · hora de Barcelona en directo, centrado en la pantalla; abajo "Selected projects" y "Last updated" (mes del último proyecto editado). Home, cada proyecto y About ocupan una pantalla (`100svh`); la imagen del proyecto llena el alto disponible (`$section-padding` arriba y abajo). El About crece si su contenido no cabe.
2. **Proyectos** uno detrás de otro con _infinite scroll_ (`components/sections/ProjectsFeed.tsx`). La primera tanda se renderiza en servidor; el resto se pide a `/api/projects?start=&end=` cuando el centinela se acerca al viewport (tamaño de tanda en `lib/scroll.ts → PROJECTS_PAGE_SIZE`). Cada proyecto: ficha a la izquierda (número, título, descripción, créditos, link) y a la derecha una foto de fondo con el pantallazo centrado (`ProjectItem.tsx`).
3. **About** a pantalla completa (`components/sections/About.tsx`): bio, contacto (el email se copia al hacer clic), servicios, clientes, retrato y pie. Aparece cuando ya se han cargado todos los proyectos.
4. **Bucle infinito**: después del About vuelve la Home. Cuando ya está todo cargado se añade al final una copia de la primera pantalla (Home + inicio del primer proyecto) del alto exacto del viewport (`LoopClone.tsx`) y Lenis pasa a `infinite: true` (`components/layout/SmoothScroll.tsx`), así que el salto al principio no se ve. También funciona hacia arriba.

Los proyectos no tienen página propia: cada uno tiene un ancla `#slug`.

El Studio de Sanity está embebido en **`/studio`** (tiene su propio layout raíz, `app/studio/layout.tsx`).

## Idiomas (EN / CA)

- **Rutas**: `app/(site)/[lang]/` es el layout raíz de la web (`<html lang>`), generado para `en` y `ca` (`lib/i18n.ts → LOCALES`). `proxy.ts` redirige las URLs sin idioma (p. ej. `/`) al último idioma elegido (cookie `NEXT_LOCALE`) o al del navegador; por defecto, inglés. Las URLs que no existen van a `app/global-not-found.tsx`.
- **Selector** "EN / CA" arriba a la derecha de la Home (`components/ui/LanguageSwitcher.tsx`).
- **Contenido**: en Sanity cada texto tiene dos casillas, **EN** y **CA** (tipos `localeString`, `localeText`, `localeRichText` en `sanity/schemas/objects.ts`). El inglés es obligatorio donde el campo lo es; si falta el catalán, la web muestra el inglés (`coalesce(campo[$lang], campo.en)` en `sanity/lib/queries.ts`). Los nombres propios (títulos de proyecto, clientes, nombre) son un solo campo.
- **Textos fijos** de la interfaz (etiquetas, controles del vídeo, avisos…) en el diccionario de `lib/i18n.ts`; en los componentes de cliente se leen con `useI18n()`.
- **SEO**: `hreflang` para `/en` y `/ca` (+ `x-default`) y sitemap con las dos versiones.

## Arrancar

```bash
nvm use          # Node 24
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev
```

- Web: http://localhost:3000 (redirige a `/en` o `/ca`)
- Studio: http://localhost:3000/studio

### Tipografía

El diseño usa **Ronzino Medium** (Collletttivo), en `public/fonts/`:

- `Ronzino-Medium.woff2`: todo el texto (se precarga en `app/(site)/[lang]/layout.tsx`).
- `Ronzino-MediumOblique.woff2` y `Ronzino-Bold.woff2`: solo para cursiva/negrita del texto enriquecido; el navegador no las descarga si no se usan.

El `@font-face` está en `styles/globals.scss` (con `ss05` y `ss06` activados, como en Figma). El resto de variantes (.otf incluidos) están fuera del repo, en la carpeta `fonts/` del proyecto.

## Scripts

| Script              | Qué hace                           |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Servidor de desarrollo             |
| `npm run build`     | Build de producción                |
| `npm run lint`      | ESLint (config de Next + Prettier) |
| `npm run typecheck` | Genera tipos de rutas y pasa `tsc` |
| `npm run format`    | Prettier sobre todo el proyecto    |

## Variables de entorno

| Variable                        | Descripción                             |
| ------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | ID del proyecto de Sanity (`g0y5txlz`)  |
| `NEXT_PUBLIC_SANITY_DATASET`    | Dataset (`production`)                  |
| `SANITY_API_READ_TOKEN`         | Token de lectura (solo servidor)        |
| `SANITY_REVALIDATE_SECRET`      | Secreto del webhook de revalidación     |
| `NEXT_PUBLIC_SITE_URL`          | URL pública (metadata, robots, sitemap) |

## Contenido (Sanity)

Los textos son traducibles (**EN / CA**, ver [Idiomas](#idiomas-en--ca)).

- **Homepage** (singleton): frase junto al nombre y título de la lista de proyectos.
- **Projects**: título, slug, descripción, créditos (Client, Studio, Code, Role, Year… como pares etiqueta/valor con enlace opcional), link, fondo (**color** con selector, **imagen** o **vídeo** en bucle con póster opcional) y pantallazo 16:10 opcional (**imagen** o **vídeo** con controles pixelados). **El orden se cambia arrastrando** en el listado "Projects" del Studio (plugin `@sanity/orderable-document-list`, campo oculto `orderRank`); los nuevos se añaden al final. Si algún proyecto sale desordenado, usa "Reset Order" en el menú del listado.
- **About** (singleton): etiqueta, bio, servicios, clientes con enlace opcional a su web (+ su etiqueta), retrato con pie ("Photo by …"), nota central del pie y crédito de la derecha ("Code by …").
- **Settings** (singleton): nombre (se usa como título del sitio), descripción SEO, imagen OG, teléfono y email.

**El Studio está en catalán**: la interfaz usa `@sanity/locale-ca-es` (único idioma disponible, ver `i18n` en `sanity.config.ts`) y todos los títulos, descripciones y validaciones de los esquemas y del menú están en catalán. Algunos textos fijos del propio Sanity o de plugins no son traducibles y salen en inglés (la pantalla de login, "Reset Order" del listado ordenable).

Esquemas en `sanity/schemas/`, estructura del Studio en `sanity/structure.ts`, queries en `sanity/lib/queries.ts`.

### Caché y revalidación

Las consultas usan caché de Next con tags (`home`, `project`, `about`, `settings`) y `revalidate` de 1 h como red de seguridad. En desarrollo no se cachea.

Para que los cambios salgan al momento en producción, crea un webhook en [sanity.io/manage](https://www.sanity.io/manage) → API → Webhooks:

- URL: `https://<dominio>/api/revalidate`
- Trigger: create, update, delete
- Projection: `{_type}`
- Secret: el mismo valor que `SANITY_REVALIDATE_SECRET`

## Estilos

SCSS con CSS Modules. Base en `styles/`:

- `_variables.scss`: colores, fuente, retícula (6 columnas, 15px de margen y separación), espaciados, breakpoints.
- `_mixins.scss`: `mq()` mobile-first, `container`, `fullscreen`, `grid` (6 columnas desde tablet, 2 en móvil), `hover`…
- `_typography.scss`: el único estilo de texto (15/20) y hovers.
- `globals.scss`: `@font-face` y reset mínimo.

En los módulos: `@use '../../styles/mixins' as *;`

## Animación

GSAP se registra una sola vez en `lib/gsap.ts` (importa siempre desde ahí). Lenis va sincronizado con el ticker de GSAP y ScrollTrigger (`components/layout/SmoothScroll.tsx`) y respeta `prefers-reduced-motion`.

### Vídeo del pantallazo con controles pixelados (`components/ui/VideoControls.tsx`)

El pantallazo de cada proyecto puede ser imagen o vídeo. El vídeo empieza en bucle y sin sonido, y tiene controles propios con iconos de mapa de bits (`PixelIcon.tsx`): play/pausa (también con clic en el vídeo), tiempo, barra de progreso de 40 bloques (clic, arrastre o flechas para buscar), sonido y pantalla completa. Se muestran en pausa, al pasar el ratón o con foco de teclado (en táctil, siempre). Si el usuario pausa, el vídeo ya no se reanuda solo al volver a entrar en pantalla.

### Modo claro / oscuro (`components/ui/ThemeToggle.tsx`)

Botón arriba a la izquierda de la Home con icono pixelado (sol en claro, luna en oscuro). El claro es el del diseño; el oscuro lo invierte (fondo negro, texto blanco). Los colores son variables CSS en `styles/globals.scss` (`:root[data-theme='dark']`). La elección se guarda en `localStorage`; sin elección, se usa la preferencia del sistema. Un script inline (`lib/theme.ts`) fija el tema antes del primer pintado para que no parpadee. Al pulsar el botón, los colores cambian con una transición suave de 0,6 s (clase temporal `.theme-transition` en `<html>`; instantáneo con "reducir movimiento").

### Rastro pixelado en la Home (`components/ui/PixelTrail.tsx`)

Al mover el ratón o deslizar el dedo por la Home se encienden píxeles de 15 px (`CELL`, la retícula del diseño) que se apagan a saltos en 0,7 s (`LIFE`, `FADE_LEVELS`). Se pintan en blanco con `mix-blend-mode: difference`: negro sobre el fondo y texto invertido donde lo pisan. Con ratón y en táctil (eventos `touch`, que siguen llegando mientras haces scroll); desactivado con "reducir movimiento"; el canvas solo se anima mientras quedan píxeles encendidos. El rastro es compartido entre la Home y su copia del final del bucle (posiciones relativas a la Home, eventos escuchados en `window`), así que al saltar de una a otra no se corta.

### Imágenes y vídeos que se despixelan (`components/ui/PixelMedia.tsx`)

Todas las imágenes y vídeos de proyectos y el retrato llegan muy pixelados y se van definiendo con el scroll (los vídeos se redibujan fotograma a fotograma mientras están pixelados, y se pausan fuera de pantalla):

- La imagen se dibuja en un `<canvas>` reducida a pocos bloques y ampliada sin suavizado. Un ScrollTrigger con `scrub` va desde que el bloque asoma por abajo hasta que su parte de arriba llega al 22% del viewport (`END_AT`). El número de bloques crece de forma geométrica y continua, de `MIN_BLOCKS` (6) hasta bloques de `SHARP_BLOCK_PX` (1,5 px). La imagen real está siempre debajo y, desde el 70% del recorrido (`FADE_FROM`), el canvas se funde hasta desaparecer: así no hay salto aunque el canvas y la imagen no sean idénticos (nitidez, perfil de color). Al volver hacia arriba se pixela otra vez.
- Para que cada bloque sea el color medio real (y no parpadee), la imagen se reduce por mitades en una pirámide que se calcula una vez (~10 ms); cada fotograma solo copia el nivel adecuado (~0,4 ms). Con vídeo la pirámide se rehace cada fotograma desde una versión pequeña.
- El fondo y el pantallazo de un proyecto usan el mismo bloque como referencia (`data-pixel-trigger`); el pantallazo termina un poco más tarde (`lag`).
- Con "reducir movimiento", sin JS o en la copia del bucle infinito se ve la imagen normal.

## Despliegue

Pensado para Vercel: importa el repo, añade las variables de entorno y añade el dominio de producción a los **CORS origins** de Sanity (con credenciales) para que funcione el Studio.
