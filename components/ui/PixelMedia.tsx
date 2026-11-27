'use client'

import { useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { urlFor } from '@/sanity/lib/image'
import type { SanityImage as SanityImageType } from '@/sanity/lib/types'
import { SanityImage } from './SanityImage'
import styles from './PixelMedia.module.scss'

/**
 * Bloques a lo ancho al empezar (muy pixelada). Se mide en bloques y no en píxeles para que
 * una imagen grande y un retrato pequeño se vean igual de pixelados en el mismo punto del scroll.
 */
const MIN_BLOCKS = 6
/** Tamaño de bloque (px de pantalla) al final del recorrido: casi la imagen real. */
const SHARP_BLOCK_PX = 1.5
/**
 * Desde este punto del recorrido (0–1) el lienzo pixelado se desvanece sobre la imagen real,
 * que ya está debajo. El lienzo nunca es idéntico a la imagen (nitidez, perfil de color del
 * PNG…), así que en vez de cambiar de uno a otro de golpe se funden.
 */
const FADE_FROM = 0.7
const MAX_DPR = 2

/**
 * Bloques a lo ancho para un progreso 0–1. Crece de forma geométrica (cada tramo de scroll
 * multiplica la resolución por lo mismo), así el cambio se percibe igual al principio y al final,
 * y termina en la resolución real del lienzo en vez de saltar desde un paso intermedio.
 */
function blocksFor(progress: number, maxBlocks: number) {
  const p = Math.min(1, Math.max(0, progress))
  return Math.max(MIN_BLOCKS, Math.round(MIN_BLOCKS * Math.pow(maxBlocks / MIN_BLOCKS, p)))
}

/** Fin del efecto: cuando la parte de arriba del bloque llega al 22% del viewport (antes de quedar en reposo). */
const END_AT = 22

type Video = { url: string; mimeType?: string }

type Props = {
  /** Imagen de Sanity… */
  image?: SanityImageType
  /** …o vídeo (bucle, sin sonido, autoplay). */
  video?: Video
  /** Imagen mientras carga el vídeo. */
  poster?: SanityImageType
  width?: number
  sizes?: string
  priority?: boolean
  /** false = medio normal, sin efecto (p. ej. en la copia del bucle infinito). */
  pixelate?: boolean
  /**
   * Retrasa el final del efecto (en % de viewport) para que una capa se despixele
   * después de otra, como el pantallazo sobre el fondo.
   */
  lag?: number
  /** Capa encima del medio y del lienzo (p. ej. los controles del vídeo). */
  overlay?: ReactNode
}

type Source = HTMLImageElement | HTMLVideoElement

function sourceSize(el: Source) {
  return el instanceof HTMLVideoElement
    ? { w: el.videoWidth, h: el.videoHeight }
    : { w: el.naturalWidth, h: el.naturalHeight }
}

function isReady(el: Source) {
  return el instanceof HTMLVideoElement
    ? el.readyState >= 2 && el.videoWidth > 0
    : el.complete && el.naturalWidth > 0
}

/**
 * Posición de la fuente entera en un lienzo de w×h con encuadre "cover" centrado
 * (como `object-fit: cover`). Solo se usa la proporción de la fuente, nunca su tamaño
 * en píxeles: ver la nota en `drawCover`.
 */
function coverPlacement(iw: number, ih: number, w: number, h: number) {
  const scale = Math.max(w / iw, h / ih)
  const dw = iw * scale
  const dh = ih * scale
  return { dx: (w - dw) / 2, dy: (h - dh) / 2, dw, dh }
}

/**
 * Dibuja la fuente entera con encuadre "cover". No se recorta en origen
 * (`drawImage(img, sx, sy, sw, sh, …)`) porque, con `srcset` en pantallas de alta densidad,
 * `naturalWidth` viene corregido por densidad (p. ej. 176 px para una imagen de 384 px reales)
 * y el recorte copiaría solo una esquina ampliada. Dibujando la imagen entera y colocándola
 * en destino, el resultado coincide siempre con `object-fit: cover`.
 */
function drawCover(ctx: CanvasRenderingContext2D, source: Source, w: number, h: number) {
  const { w: iw, h: ih } = sourceSize(source)
  const { dx, dy, dw, dh } = coverPlacement(iw, ih, w, h)
  ctx.drawImage(source, dx, dy, dw, dh)
}

/**
 * Imagen o vídeo que llega muy pixelado y se despixela al entrar en pantalla con el scroll.
 * Ocupa todo su contenedor (equivale a `fill` + `object-fit: cover`).
 */
export function PixelMedia({
  image,
  video,
  poster,
  width = 2000,
  sizes = '100vw',
  priority,
  pixelate = true,
  lag = 0,
  overlay,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const canvas = canvasRef.current
      const source = root?.querySelector<Source>('video, img')
      if (!root || !source) return
      const isVideo = source instanceof HTMLVideoElement

      // Vídeo: solo se reproduce cuando está cerca de la pantalla
      let visibility: IntersectionObserver | undefined
      if (isVideo) {
        visibility = new IntersectionObserver(
          ([entry]) => {
            // Si lo pausó el usuario (controles propios), no se reanuda solo
            if (entry.isIntersecting) {
              if (source.dataset.userPaused !== 'true') void source.play().catch(() => {})
            } else source.pause()
          },
          { rootMargin: '25% 0px' },
        )
        visibility.observe(root)
      }

      const ctx = canvas?.getContext('2d')
      const buffer = document.createElement('canvas')
      const bufferCtx = buffer.getContext('2d')
      if (!pixelate || !canvas || !ctx || !bufferCtx) return () => visibility?.disconnect()

      /**
       * Pirámide de reducciones por mitades (w×h, w/2×h/2, …). Cada nivel promedia el anterior,
       * así cada bloque es el color medio real de su zona (una sola reducción grande solo
       * muestrea unos pocos píxeles y los colores parpadean al cambiar de tamaño).
       * Con imágenes se calcula una vez y se reutiliza; con vídeo se rehace en cada fotograma
       * partiendo de una versión pequeña para que sea barato.
       */
      let pyramid: HTMLCanvasElement[] = []
      let pyramidKey = ''

      const buildPyramid = (sw0: number, sh0: number, minW: number) => {
        const levels: HTMLCanvasElement[] = []
        let prev = document.createElement('canvas')
        prev.width = sw0
        prev.height = sh0
        const c0 = prev.getContext('2d')
        if (!c0) return levels
        c0.imageSmoothingEnabled = true
        c0.imageSmoothingQuality = 'high'
        drawCover(c0, source, sw0, sh0)
        levels.push(prev)
        while (prev.width / 2 >= minW && prev.height >= 2) {
          const next = document.createElement('canvas')
          next.width = Math.max(1, Math.round(prev.width / 2))
          next.height = Math.max(1, Math.round(prev.height / 2))
          const c = next.getContext('2d')
          if (!c) break
          c.imageSmoothingEnabled = true
          c.drawImage(prev, 0, 0, next.width, next.height)
          levels.push(next)
          prev = next
        }
        return levels
      }

      let progress = 0
      /** Qué hay pintado en el lienzo: tamaño, fuente y bloques. Si algo cambia, se repinta. */
      let drawnKey = ''

      /** Identifica la fuente actual: el navegador puede cambiar de versión (srcset) al redimensionar. */
      const sourceKey = () => {
        const { w, h } = sourceSize(source)
        return `${source.currentSrc}|${w}x${h}`
      }

      const draw = (force = false) => {
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
        const w = Math.max(1, Math.round(root.clientWidth * dpr))
        const h = Math.max(1, Math.round(root.clientHeight * dpr))
        const blocksX = Math.min(w, blocksFor(progress, root.clientWidth / SHARP_BLOCK_PX))
        const key = `${w}x${h}|${blocksX}|${sourceKey()}`

        // Opacidad del lienzo: 1 hasta FADE_FROM y baja a 0 al final del recorrido
        const fade = Math.min(1, Math.max(0, (1 - progress) / (1 - FADE_FROM)))
        canvas.style.opacity = String(fade)

        const sharp = progress >= 1
        if (sharp) {
          root.dataset.state = 'sharp'
          return
        }
        // Hasta el primer dibujo la imagen real se oculta (si no, se vería sin pixelar)
        if (!drawnKey) root.dataset.state = 'pending'
        if (!isReady(source)) return
        // Solo se ahorra el repintado si el lienzo ya tiene exactamente esto dibujado
        // (mismo tamaño, misma versión de la imagen y mismos bloques); si no, quedaría estirado.
        if (!force && drawnKey === key) {
          root.dataset.state = 'pixelated'
          return
        }

        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
        }
        const blocksY = Math.max(1, Math.round((blocksX * h) / w))

        // 1) Nivel de la pirámide más pequeño que aún tenga al menos blocksX de ancho
        if (isVideo) {
          // Vídeo: base de 4× los bloques (máx. tamaño del lienzo) y dos o tres mitades
          const base = Math.min(w, blocksX * 4)
          pyramid = buildPyramid(base, Math.max(1, Math.round((base * h) / w)), blocksX)
        } else {
          const levelsKey = `${w}x${h}|${sourceKey()}`
          if (levelsKey !== pyramidKey) {
            pyramid = buildPyramid(w, h, MIN_BLOCKS)
            pyramidKey = levelsKey
          }
        }
        let level = pyramid[0]
        for (const l of pyramid) if (l.width >= blocksX) level = l
        if (!level) return

        if (buffer.width !== blocksX || buffer.height !== blocksY) {
          buffer.width = blocksX
          buffer.height = blocksY
        }
        bufferCtx.imageSmoothingEnabled = true
        bufferCtx.imageSmoothingQuality = 'high'
        bufferCtx.drawImage(level, 0, 0, blocksX, blocksY)

        // 2) Ampliar sin suavizado: bloques duros
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(buffer, 0, 0, blocksX, blocksY, 0, 0, w, h)
        drawnKey = key
        root.dataset.state = 'pixelated'
      }

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        root.dataset.state = 'pending'

        // Si está dentro de un bloque marcado (la imagen del proyecto), todas sus capas
        // usan ese bloque como referencia y quedan nítidas a la vez en reposo.
        const triggerEl = root.closest<HTMLElement>('[data-pixel-trigger]') ?? root

        const trigger = ScrollTrigger.create({
          trigger: triggerEl,
          // Empieza al asomar por abajo y termina justo antes de que el bloque quede en su sitio
          start: 'top bottom',
          end: `top ${Math.max(2, END_AT - lag)}%`,
          scrub: true,
          onUpdate: (self) => {
            progress = self.progress
            draw() // solo redibuja si cambia el número de bloques
          },
        })

        // Estado inicial según la posición actual (p. ej. al recargar a media página)
        progress = trigger.progress

        const loadEvent = isVideo ? 'loadeddata' : 'load'
        const onLoad = () => draw(true)
        source.addEventListener(loadEvent, onLoad)
        draw(true)

        // Vídeo pixelado: se redibuja cada fotograma mientras se reproduce
        const onTick = () => {
          if (isVideo && !source.paused && root.dataset.state === 'pixelated') draw(true)
        }
        if (isVideo) gsap.ticker.add(onTick)

        const resize = new ResizeObserver(() => draw(true))
        resize.observe(root)

        return () => {
          source.removeEventListener(loadEvent, onLoad)
          if (isVideo) gsap.ticker.remove(onTick)
          resize.disconnect()
          trigger.kill()
          delete root.dataset.state
        }
      })

      return () => {
        mm.revert()
        visibility?.disconnect()
      }
    },
    {
      scope: rootRef,
      dependencies: [pixelate, lag, image?.asset?._id, video?.url],
    },
  )

  if (!video?.url && !image?.asset) return null

  return (
    <div ref={rootRef} className={styles.root}>
      {video?.url ? (
        <video
          className={styles.video}
          muted
          loop
          playsInline
          autoPlay
          preload={priority ? 'auto' : 'metadata'}
          poster={poster?.asset ? urlFor(poster).width(1600).url() : undefined}
          // Decorativo salvo que tenga controles propios
          aria-hidden={overlay ? undefined : true}
        >
          <source src={video.url} type={video.mimeType} />
        </video>
      ) : (
        <SanityImage image={image} width={width} sizes={sizes} priority={priority} fill />
      )}
      {pixelate && <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />}
      {overlay}
    </div>
  )
}
