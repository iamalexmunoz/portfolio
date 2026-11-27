'use client'

import {
  useCallback,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useI18n } from '@/components/layout/I18nProvider'
import { PixelIcon } from './PixelIcon'
import styles from './VideoControls.module.scss'

/** Bloques de la barra de progreso: se rellena a saltos, como un medidor de 8 bits. */
const SEGMENTS = 40

type VideoState = { paused: boolean; muted: boolean; current: number; duration: number }

const INITIAL: VideoState = { paused: true, muted: true, current: 0, duration: 0 }
const EVENTS = [
  'play',
  'pause',
  'loadeddata',
  'loadedmetadata',
  'durationchange',
  'timeupdate',
  'seeked',
  'volumechange',
]

/** Estado del vídeo leído de sus eventos (sin duplicarlo en useState). */
function useVideoState(getVideo: () => HTMLVideoElement | null) {
  const cache = useRef<VideoState>(INITIAL)
  const subscribe = useCallback(
    (notify: () => void) => {
      const video = getVideo()
      if (!video) return () => {}
      const update = () => {
        cache.current = {
          paused: video.paused,
          muted: video.muted,
          current: video.currentTime,
          duration: video.duration || 0,
        }
        notify()
      }
      update()
      EVENTS.forEach((e) => video.addEventListener(e, update))
      return () => EVENTS.forEach((e) => video.removeEventListener(e, update))
    },
    [getVideo],
  )
  return useSyncExternalStore(
    subscribe,
    () => cache.current,
    () => INITIAL,
  )
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Controles propios para el vídeo hermano (el `<video>` dentro del mismo contenedor):
 * play/pausa, tiempo, barra de progreso por bloques (clic o arrastre para buscar),
 * sonido y pantalla completa. Al hacer clic en el vídeo también se pausa/reanuda.
 * Si el usuario pausa, el vídeo ya no se vuelve a reproducir solo al entrar en pantalla.
 */
export function VideoControls({ label }: { label: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  const getVideo = useCallback(
    () => rootRef.current?.parentElement?.querySelector('video') ?? null,
    [],
  )

  const { t } = useI18n()
  const { paused, muted, current, duration } = useVideoState(getVideo)

  const fullscreen = useSyncExternalStore(
    (notify) => {
      document.addEventListener('fullscreenchange', notify)
      return () => document.removeEventListener('fullscreenchange', notify)
    },
    () =>
      !!document.fullscreenElement && document.fullscreenElement === rootRef.current?.parentElement,
    () => false,
  )

  const togglePlay = () => {
    const video = getVideo()
    if (!video) return
    if (video.paused) {
      delete video.dataset.userPaused
      void video.play().catch(() => {})
    } else {
      // Pausa del usuario: PixelMedia no lo volverá a reproducir al entrar en pantalla
      video.dataset.userPaused = 'true'
      video.pause()
    }
  }

  const toggleMute = () => {
    const video = getVideo()
    if (!video) return
    video.muted = !video.muted
    if (!video.muted && video.volume === 0) video.volume = 1
  }

  const toggleFullscreen = () => {
    const box = rootRef.current?.parentElement
    if (!box) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void box.requestFullscreen?.().catch(() => {})
  }

  // Buscar con clic o arrastre en la barra
  const seekTo = (clientX: number) => {
    const video = getVideo()
    const bar = barRef.current
    if (!video || !bar || !video.duration) return
    const rect = bar.getBoundingClientRect()
    const fraction = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    video.currentTime = fraction * video.duration
  }
  const onBarDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    seekTo(event.clientX)
  }
  const onBarMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) seekTo(event.clientX)
  }
  const onBarKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const video = getVideo()
    if (!video) return
    if (event.key === 'ArrowRight')
      video.currentTime = Math.min(video.duration, video.currentTime + 5)
    if (event.key === 'ArrowLeft') video.currentTime = Math.max(0, video.currentTime - 5)
  }

  const progress = duration ? current / duration : 0
  const filled = Math.round(progress * SEGMENTS)

  return (
    <div ref={rootRef} className={styles.root} data-paused={paused || undefined}>
      {/* Clic en el vídeo = play/pausa */}
      <button
        type="button"
        className={styles.surface}
        onClick={togglePlay}
        aria-label={paused ? t.video.playTitle(label) : t.video.pauseTitle(label)}
        tabIndex={-1}
      />

      <div className={styles.bar}>
        <button
          type="button"
          className={styles.button}
          onClick={togglePlay}
          aria-label={paused ? t.video.play : t.video.pause}
        >
          <PixelIcon name={paused ? 'play' : 'pause'} />
        </button>

        <span className={styles.time}>
          {formatTime(current)} / {formatTime(duration)}
        </span>

        <div
          ref={barRef}
          className={styles.progress}
          role="slider"
          tabIndex={0}
          aria-label={t.video.progress}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(current)}
          aria-valuetext={t.video.timeOf(formatTime(current), formatTime(duration))}
          onPointerDown={onBarDown}
          onPointerMove={onBarMove}
          onKeyDown={onBarKey}
        >
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className={styles.segment} data-filled={i < filled || undefined} />
          ))}
        </div>

        <button
          type="button"
          className={styles.button}
          onClick={toggleMute}
          aria-label={muted ? t.video.unmute : t.video.mute}
        >
          <PixelIcon name={muted ? 'muted' : 'sound'} />
        </button>

        <button
          type="button"
          className={styles.button}
          onClick={toggleFullscreen}
          aria-label={fullscreen ? t.video.exitFullscreen : t.video.fullscreen}
        >
          <PixelIcon name={fullscreen ? 'collapse' : 'expand'} />
        </button>
      </div>
    </div>
  )
}
