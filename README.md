# Àlex Muñoz — Portfolio

Web de una sola página para Àlex Muñoz, hecha con **Next.js (App Router)**, **Sanity** como CMS, **SCSS** (sin Tailwind), **GSAP** y **Lenis**.

## Cómo funciona

Todo vive en `/`:

1. **Home** a pantalla completa (`components/sections/Hero.tsx`).
2. **Proyectos** uno detrás de otro con _infinite scroll_ (`components/sections/ProjectsFeed.tsx`). La primera tanda se renderiza en servidor; el resto se pide a `/api/projects?start=&end=` cuando el centinela se acerca al viewport (tamaño de tanda en `lib/scroll.ts → PROJECTS_PAGE_SIZE`).
3. **About** a pantalla completa (`components/sections/About.tsx`). Aparece cuando ya se han cargado todos los proyectos. El enlace "About" del menú carga lo que falte y baja hasta él.

Los proyectos no tienen página propia: cada uno tiene un ancla `#slug`.

El Studio de Sanity está embebido en **`/studio`**.

## Arrancar

```bash
nvm use          # Node 24
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev
```

- Web: http://localhost:3000
- Studio: http://localhost:3000/studio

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

- **Homepage** (singleton): titular, intro e imagen de fondo.
- **Projects**: título, slug, cliente, año, disciplinas, descripción, portada, galería y `sortOrder` (menor = antes).
- **About** (singleton): titular, texto, retrato, email y enlaces.
- **Settings** (singleton): título del sitio, descripción SEO e imagen OG.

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

- `_variables.scss`: colores, tipografía, espaciado fluido con `clamp()`, breakpoints.
- `_mixins.scss`: `mq()` mobile-first, `container`, `fullscreen`, `grid`, `hover`…
- `_typography.scss`: escalas de texto.
- `globals.scss`: reset mínimo.

En los módulos: `@use '../../styles/mixins' as *;`

## Animación

GSAP se registra una sola vez en `lib/gsap.ts` (importa siempre desde ahí). Lenis va sincronizado con el ticker de GSAP y ScrollTrigger (`components/layout/SmoothScroll.tsx`). Con `prefers-reduced-motion` se desactivan las animaciones de entrada y el suavizado.

## Despliegue

Pensado para Vercel: importa el repo, añade las variables de entorno y añade el dominio de producción a los **CORS origins** de Sanity (con credenciales) para que funcione el Studio.
