import { useCallback, useEffect, useRef, useState } from 'react'
import { saveBlob } from '../../lib/saveFile'
import { audioFileName, ayahAudio, surahAudio, type ReciterId } from '../../services/audio'
import { downloadFile, HttpError } from '../../services/content'

export interface DownloadState {
  surah: number
  ayah?: number
  reciter: ReciterId
  status: 'downloading' | 'done' | 'missing' | 'blocked' | 'failed'
  received: number
  total: number
  /** The file's own address, offered as a fallback when the app could not fetch it itself. */
  url: string
}

/**
 * Downloads one recitation file (a surah or an ayah) to the device. One at a time.
 * `blocked` means the request failed before any response: offline, or the server does not allow
 * this app to read the file (CORS). The person can still open the file's address directly.
 */
export function useAudioDownload() {
  const [state, setState] = useState<DownloadState | null>(null)
  const abort = useRef<AbortController | null>(null)

  const cancel = useCallback(() => { abort.current?.abort(); abort.current = null; setState(null) }, [])
  useEffect(() => () => abort.current?.abort(), [])

  const start = useCallback(async (reciter: ReciterId, surah: number, ayah?: number) => {
    abort.current?.abort()
    const controller = new AbortController()
    abort.current = controller
    const url = ayah ? ayahAudio(reciter, surah, ayah) : surahAudio(reciter, surah)
    const base = { surah, ayah, reciter, url, received: 0, total: 0 }
    setState({ ...base, status: 'downloading' })
    try {
      const blob = await downloadFile(url, { signal: controller.signal, onProgress: (received, total) => setState((s) => (s && abort.current === controller ? { ...s, received, total } : s)) })
      if (controller.signal.aborted) return
      saveBlob(blob, audioFileName(reciter, surah, ayah))
      setState({ ...base, status: 'done', received: blob.size, total: blob.size })
    } catch (error) {
      if (controller.signal.aborted) return
      setState({ ...base, status: error instanceof HttpError ? (error.status === 404 || error.status === 403 ? 'missing' : 'failed') : 'blocked' })
    } finally {
      if (abort.current === controller) abort.current = null
    }
  }, [])

  return { state, start, cancel, dismiss: () => setState(null) }
}
