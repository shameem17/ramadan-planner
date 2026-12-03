import { SURAH_BN } from '../content/surahNames'
import meta from '../content/surahMeta.json'
import { bundled, cached, fetchJson } from './content'

export interface Ayah { n: number; ar: string; bn: string }
export type QuranSource = 'bundled' | 'quranenc' | 'alquran'
export interface SurahText { source: QuranSource; ayahs: Ayah[] }

export const surahs = (meta as Array<[string, number, number]>).map(([arabic, count, meccan], i, all) => ({
  id: i + 1,
  arabic,
  bn: SURAH_BN[i]!,
  count,
  meccan: meccan === 1,
  /** Number of ayahs before this surah, for audio file numbering. */
  before: all.slice(0, i).reduce((s, x) => s + x[1], 0),
}))

export const isBundled = (id: number) => id === 1 || id === 67 || id >= 93

function checked(id: number, source: QuranSource, ayahs: Ayah[]): SurahText {
  if (ayahs.length !== surahs[id - 1]!.count || ayahs.some((a) => !a.ar || typeof a.bn !== 'string')) throw new Error('unexpected response')
  return { source, ayahs }
}

export function loadSurah(id: number): Promise<SurahText> {
  if (isBundled(id)) return bundled(`quran/${id}.json`).then((j) => checked(id, 'bundled', j as Ayah[]))
  return cached(`quran:${id}`, [
    async () => {
      const j = (await fetchJson(`https://quranenc.com/api/v1/translation/sura/bengali_zakaria/${id}`)) as { result: Array<{ aya: string; arabic_text: string; translation: string }> }
      return checked(id, 'quranenc', j.result.map((r) => ({ n: Number(r.aya), ar: r.arabic_text, bn: r.translation })))
    },
    async () => {
      const j = (await fetchJson(`https://api.alquran.cloud/v1/surah/${id}/editions/quran-uthmani,bn.bengali`)) as { data: Array<{ ayahs: Array<{ numberInSurah: number; text: string }> }> }
      const [ar, bn] = j.data
      return checked(id, 'alquran', ar!.ayahs.map((a, i) => ({ n: a.numberInSurah, ar: a.text, bn: bn!.ayahs[i]!.text })))
    },
  ])
}

export const ayahAudio = (surah: number, ayah: number) => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${surahs[surah - 1]!.before + ayah}.mp3`
