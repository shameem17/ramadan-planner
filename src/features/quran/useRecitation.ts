import { useCallback, useEffect, useRef, useState } from 'react'
import { ayahAudio, surahAudio } from '../../services/audio'
import { usePreferences } from '../../stores/preferences'
import { afterEnd, refKey, type AyahRef, type Step } from './logic'

/** 'ayahs' plays one file per ayah; 'surah' plays the single full-surah recording. */
export type Track = { mode: 'ayahs'; queue: AyahRef[]; step: Step } | { mode: 'surah'; surah: number }
export type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'error'

export function useRecitation() {
  const [track, setTrack] = useState<Track | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  /** True after the full-surah file failed and playback switched to ayah-by-ayah. */
  const [fellBack, setFellBack] = useState(false)
  const [time, setTime] = useState({ at: 0, length: 0 })
  // One element for the whole visit: mobile browsers only allow reuse of an element the user started.
  const [audio] = useState(() => new Audio())
  const current = useRef<Track | null>(null)
  const request = useRef(0)
  const { reciter, speed, repeat } = usePreferences()
  const settings = useRef({ reciter, speed, repeat })
  settings.current = { reciter, speed, repeat }

  const load = useCallback((next: Track) => {
    const id = ++request.current
    current.current = next
    setTrack(next)
    setStatus('loading')
    setTime({ at: 0, length: 0 })
    const { reciter, speed } = settings.current
    const ref = next.mode === 'ayahs' ? next.queue[next.step.index]! : null
    audio.src = ref ? ayahAudio(reciter, ref.surah, ref.ayah) : surahAudio(reciter, (next as { surah: number }).surah)
    audio.defaultPlaybackRate = speed
    audio.playbackRate = speed
    audio.play().catch((error: DOMException) => {
      // A newer request replaces this one; load errors arrive through onerror.
      if (id !== request.current || error.name === 'AbortError') return
      if (error.name === 'NotAllowedError') setStatus('paused')
    })
  }, [audio])

  const stop = useCallback(() => {
    request.current++
    current.current = null
    audio.pause()
    audio.removeAttribute('src')
    setTrack(null)
    setStatus('idle')
    setFellBack(false)
  }, [audio])

  const playAyahs = useCallback((queue: AyahRef[], index = 0) => {
    setFellBack(false)
    load({ mode: 'ayahs', queue, step: { index, plays: 1 } })
  }, [load])

  const playSurah = useCallback((surah: number) => {
    setFellBack(false)
    load({ mode: 'surah', surah })
  }, [load])

  const fallbackQueue = useRef<(surah: number) => AyahRef[]>(() => [])

  useEffect(() => {
    audio.onplaying = () => setStatus('playing')
    audio.onwaiting = () => setStatus('loading')
    audio.onpause = () => { if (!audio.ended && current.current) setStatus((s) => (s === 'error' ? s : 'paused')) }
    audio.ontimeupdate = () => setTime({ at: audio.currentTime, length: Number.isFinite(audio.duration) ? audio.duration : 0 })
    audio.onended = () => {
      const t = current.current
      if (t?.mode !== 'ayahs') return stop()
      const step = afterEnd(t.step, settings.current.repeat, t.queue.length)
      if (step) load({ ...t, step })
      else stop()
    }
    audio.onerror = () => {
      const t = current.current
      if (!t) return
      if (t.mode === 'surah' && navigator.onLine) {
        const queue = fallbackQueue.current(t.surah)
        setFellBack(true)
        load({ mode: 'ayahs', queue, step: { index: 0, plays: 1 } })
      } else setStatus('error')
    }
  }, [audio, load, stop])

  useEffect(() => () => stop(), [stop])
  useEffect(() => { audio.defaultPlaybackRate = speed; audio.playbackRate = speed }, [audio, speed])
  // Changing reciter restarts what is loaded in the new voice.
  const voice = useRef(reciter)
  useEffect(() => {
    if (voice.current === reciter) return
    voice.current = reciter
    if (current.current) load(current.current)
  }, [reciter, load])

  const toggle = () => {
    if (status === 'error' && current.current) return load(current.current)
    if (audio.paused) void audio.play().catch(() => undefined)
    else audio.pause()
  }
  const skip = (delta: number) => {
    const t = current.current
    if (t?.mode !== 'ayahs') return
    const index = t.step.index + delta
    if (index >= 0 && index < t.queue.length) load({ ...t, step: { index, plays: 1 } })
  }
  const seek = (seconds: number) => { audio.currentTime = seconds }

  const ref = track?.mode === 'ayahs' ? track.queue[track.step.index]! : null
  return { track, status, ref, activeKey: ref ? refKey(ref) : null, time, fellBack, fallbackQueue, playAyahs, playSurah, toggle, skip, seek, stop }
}
export type Recitation = ReturnType<typeof useRecitation>
