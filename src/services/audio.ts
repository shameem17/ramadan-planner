import { surahs } from './surahs'

/*
 * Islamic Network CDN. Bitrates differ per reciter and a wrong one returns 403.
 * Terms: personal and educational use; recordings remain the reciters' copyright.
 */
export const RECITERS = [
  { id: 'ar.alafasy', kbps: 128, bn: 'মিশারি রাশিদ আল-আফাসি', en: 'Mishary Rashid Alafasy' },
  { id: 'ar.husary', kbps: 128, bn: 'মাহমুদ খলিল আল-হুসারি', en: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.minshawi', kbps: 128, bn: 'মুহাম্মাদ সিদ্দিক আল-মিনশাবি', en: 'Mohamed Siddiq Al-Minshawi' },
  { id: 'ar.abdulbasitmurattal', kbps: 64, bn: 'আবদুল বাসিত আবদুস সামাদ', en: 'Abdul Basit Abdus Samad' },
] as const

export type ReciterId = (typeof RECITERS)[number]['id']
export const RECITER_IDS = RECITERS.map((r) => r.id)
export const reciter = (id: ReciterId) => RECITERS.find((r) => r.id === id) ?? RECITERS[0]

const CDN = 'https://cdn.islamic.network/quran'
export function ayahAudio(id: ReciterId, surah: number, ayah: number) {
  return `${CDN}/audio/${reciter(id).kbps}/${id}/${surahs[surah - 1]!.before + ayah}.mp3`
}
/** Name for a saved file: ASCII only, with the reciter, so files from different reciters never clash. */
export function audioFileName(id: ReciterId, surah: number, ayah?: number) {
  const who = id.replace(/^ar\./, '')
  return ayah ? `surah-${surah}-ayah-${ayah}-${who}.mp3` : `surah-${surah}-${who}.mp3`
}
export const surahAudio = (id: ReciterId, surah: number) => `${CDN}/audio-surah/${reciter(id).kbps}/${id}/${surah}.mp3`
