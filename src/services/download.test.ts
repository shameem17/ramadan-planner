import { afterEach, describe, expect, it, vi } from 'vitest'
import { audioFileName, ayahAudio, surahAudio } from './audio'
import { downloadFile, HttpError } from './content'

const stream = (chunks: number[][]) => new ReadableStream<Uint8Array>({ start(c) { chunks.forEach((x) => c.enqueue(new Uint8Array(x))); c.close() } })
afterEach(() => vi.unstubAllGlobals())

describe('recitation download', () => {
  it('names files with ASCII only and the reciter', () => {
    expect(audioFileName('ar.alafasy', 112)).toBe('surah-112-alafasy.mp3')
    expect(audioFileName('ar.abdulbasitmurattal', 2, 255)).toBe('surah-2-ayah-255-abdulbasitmurattal.mp3')
  })
  it('uses the same addresses as playback', () => {
    expect(surahAudio('ar.alafasy', 112)).toBe('https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/112.mp3')
    expect(ayahAudio('ar.alafasy', 1, 1)).toMatch(/\/audio\/128\/ar\.alafasy\/1\.mp3$/)
  })
  it('collects the bytes and reports progress, sending no credentials', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(stream([[1, 2, 3], [4, 5]]), { headers: { 'content-length': '5', 'content-type': 'audio/mpeg' } }))
    vi.stubGlobal('fetch', fetchMock)
    const seen: Array<[number, number]> = []
    const blob = await downloadFile('https://cdn.islamic.network/x.mp3', { signal: new AbortController().signal, onProgress: (r, t) => seen.push([r, t]) })
    expect(blob.size).toBe(5)
    expect(blob.type).toBe('audio/mpeg')
    expect(seen).toEqual([[3, 5], [5, 5]])
    expect(fetchMock.mock.calls[0]![1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' })
  })
  it('throws an HttpError for a missing file', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })))
    await expect(downloadFile('https://cdn.islamic.network/x.mp3', { signal: new AbortController().signal, onProgress: () => {} })).rejects.toBeInstanceOf(HttpError)
  })
  it('stops when cancelled', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn().mockImplementation((_u: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('x', 'AbortError'))))))
    const pending = downloadFile('https://cdn.islamic.network/x.mp3', { signal: controller.signal, onProgress: () => {} })
    controller.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
})
