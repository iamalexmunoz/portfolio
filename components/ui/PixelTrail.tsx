'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import styles from './PixelTrail.module.scss'

/** Lado de cada píxel del rastro, en px de pantalla (la retícula del diseño es de 15 px). */
const CELL = 15
/** Cuánto tarda un píxel en desaparecer, en segundos. */
const LIFE = 0.7
/** Niveles de opacidad del fundido: va a saltos, como el resto del pixelado. */
const FADE_LEVELS = 4
/** Probabilidad de que se encienda también un píxel vecino (rastro menos rígido). */
const SPREAD = 0.35
const MAX_DPR = 2

type Cell = { x: number; y: number; born: number }
type Instance = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  area: HTMLElement
  dpr: number
}

/*
 * Rastro compartido entre todas las Home de la página (la real y la copia del final del bucle).
 * Las posiciones son relativas a la Home, así que las dos pintan lo mismo y, al saltar de la
 * copia a la original, el rastro sigue sin cortes. El ratón se escucha una sola vez en la
 * ventana y se reparte a la Home que esté debajo del puntero.
 */
const cells = new Map<string, Cell>()
const instances = new Set<Instance>()
let last: { x: number; y: number; area: HTMLElement } | null = null
let running = false

function render() {
  const now = performance.now() / 1000
  for (const [key, cell] of cells) if (now - cell.born >= LIFE) cells.delete(key)

  for (const inst of instances) {
    const { ctx, canvas, dpr } = inst
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#fff'
    const size = CELL * dpr
    for (const cell of cells.values()) {
      const age = (now - cell.born) / LIFE
      // Opacidad a saltos: 1 → 0,75 → 0,5 → 0,25
      ctx.globalAlpha = Math.ceil((1 - age) * FADE_LEVELS) / FADE_LEVELS
      ctx.fillRect(cell.x * size, cell.y * size, size, size)
    }
    ctx.globalAlpha = 1
  }

  if (cells.size === 0) {
    running = false
    gsap.ticker.remove(render)
  }
}

function start() {
  if (running) return
  running = true
  gsap.ticker.add(render)
}

function light(cx: number, cy: number, now: number) {
  cells.set(`${cx},${cy}`, { x: cx, y: cy, born: now })
}

/** Enciende el rastro hasta el punto (coordenadas de pantalla), venga del ratón o del dedo. */
function trailTo(clientX: number, clientY: number) {
  // ¿Sobre qué Home está el puntero? (la real o la copia del final)
  let hit: { x: number; y: number; area: HTMLElement } | null = null
  for (const { area } of instances) {
    const rect = area.getBoundingClientRect()
    if (
      clientX >= rect.left &&
      clientX < rect.right &&
      clientY >= rect.top &&
      clientY < rect.bottom
    ) {
      hit = { x: clientX - rect.left, y: clientY - rect.top, area }
      break
    }
  }
  if (!hit) {
    last = null
    return
  }

  // Rellena el tramo desde la última posición para que no queden huecos al mover rápido
  const now = performance.now() / 1000
  const from = last ?? hit
  const steps = Math.max(1, Math.ceil(Math.hypot(hit.x - from.x, hit.y - from.y) / (CELL * 0.75)))
  for (let i = 1; i <= steps; i++) {
    const cx = Math.floor((from.x + ((hit.x - from.x) * i) / steps) / CELL)
    const cy = Math.floor((from.y + ((hit.y - from.y) * i) / steps) / CELL)
    light(cx, cy, now)
    if (Math.random() < SPREAD) {
      const dir = Math.floor(Math.random() * 4)
      light(cx + [1, -1, 0, 0][dir], cy + [0, 0, 1, -1][dir], now)
    }
  }
  last = hit
  start()
}

// Ratón y lápiz. El táctil va por eventos touch: los de puntero se cancelan en cuanto
// el dedo empieza a hacer scroll y el rastro se cortaría.
function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  trailTo(event.clientX, event.clientY)
}

// Dedo: se sigue mientras se arrastra (también haciendo scroll); al levantarlo, el siguiente
// toque empieza un rastro nuevo en vez de unirse con el anterior.
function onTouchStart(event: TouchEvent) {
  last = null
  const touch = event.touches[0]
  if (touch) trailTo(touch.clientX, touch.clientY)
}

function onTouchMove(event: TouchEvent) {
  const touch = event.touches[0]
  if (touch) trailTo(touch.clientX, touch.clientY)
}

function onLeave() {
  last = null
}

/**
 * Rastro pixelado que sigue al ratón o al dedo: la retícula se enciende en bloques de CELL px
 * que se apagan a saltos. Se pinta en blanco con `mix-blend-mode: difference`, así sobre el
 * fondo blanco se ve negro y sobre el texto negro lo invierte.
 * Desactivado con "reducir movimiento". Va dentro de un contenedor posicionado.
 */
export function PixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const area = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !area || !ctx) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const inst: Instance = { canvas, ctx, area, dpr: 1 }
    const resize = () => {
      inst.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(area.clientWidth * inst.dpr)
      canvas.height = Math.round(area.clientHeight * inst.dpr)
      if (cells.size) start()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(area)

    // Un solo listener para todas las instancias
    if (instances.size === 0) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: true })
      window.addEventListener('touchend', onLeave, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    instances.add(inst)

    return () => {
      instances.delete(inst)
      resizeObserver.disconnect()
      if (instances.size === 0) {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('touchstart', onTouchStart)
        window.removeEventListener('touchmove', onTouchMove)
        window.removeEventListener('touchend', onLeave)
        document.documentElement.removeEventListener('pointerleave', onLeave)
        gsap.ticker.remove(render)
        running = false
        cells.clear()
        last = null
      }
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.trail} aria-hidden="true" />
}
