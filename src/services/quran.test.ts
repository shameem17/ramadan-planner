import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ayahAudio, surahAudio } from './audio'
import { cache } from './content'
import { loadSurah } from './quran'

// Placeholder strings stand in for text: these tests are about source order and caching.
const quranEnc = { result: Array.from({ length: 7 }, (_, i) => ({ aya: String(i + 1), arabic_text: 'ar', translation: 'bn', footnotes: i ? '' : 'note' })) }
const alQuran = { data: [0, 1].map(() => ({ ayahs: Array.from({ length: 7 }, (_, i) => ({ numberInSurah: i + 1, text: 'x' })) })) }
let version = '1'
let up: { quranenc: boolean; alquran: boolean }
const reply = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }))
const fetchMock = vi.fn((url: string) => {
  if (url.includes('translations/list')) return up.quranenc ? reply({ translations: [{ key: 'bengali_zakaria', version }] }) : reply({}, 503)
  if (url.includes('quranenc')) return up.quranenc ? reply(quranEnc) : reply({}, 503)
  if (url.includes('alquran')) return up.alquran ? reply(alQuran) : reply({}, 404)
  return reply(Array.from({ length: 7 }, (_, i) => ({ n: i + 1, ar: 'a', bn: 'b' })))
})

beforeEach(async () => {
  await cache.items.clear()
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockClear()
  up = { quranenc: true, alquran: true }
})
afterEach(() => vi.unstubAllGlobals())

describe('surah text', () => {
  it('uses QuranEnc, keeps footnotes and version, then reads from the cache', async () => {
    const first = await loadSurah(1)
    expect(first).toMatchObject({ source: 'quranenc', version: '1' })
    expect(first.ayahs[0]!.notes).toBe('note')
    up.quranenc = false
    expect((await loadSurah(1)).source).toBe('quranenc')
  })
  it('falls back to AlQuran Cloud, then retries the primary source later', async () => {
    up.quranenc = false
    expect((await loadSurah(1)).source).toBe('alquran')
    up.quranenc = true
    expect((await loadSurah(1)).source).toBe('quranenc')
  })
  it('uses the bundled surah when both sources fail, without caching it', async () => {
    up = { quranenc: false, alquran: false }
    expect((await loadSurah(1)).source).toBe('bundled')
    expect(await cache.items.get('quran2:1')).toBeUndefined()
  })
  it('fails for a surah with no offline copy', async () => {
    up = { quranenc: false, alquran: false }
    await expect(loadSurah(2)).rejects.toThrow()
  })
  it('rejects a short response', async () => {
    up.alquran = false
    await expect(loadSurah(2)).rejects.toThrow() // 7 ayahs where 286 are expected
  })
})

describe('audio addresses', () => {
  it('numbers ayahs across the whole Quran and uses each reciter bitrate', () => {
    expect(ayahAudio('ar.alafasy', 2, 255)).toBe('https://cdn.islamic.network/quran/audio/128/ar.alafasy/262.mp3')
    expect(surahAudio('ar.abdulbasitmurattal', 36)).toBe('https://cdn.islamic.network/quran/audio-surah/64/ar.abdulbasitmurattal/36.mp3')
  })
})
