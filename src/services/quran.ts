import { bundled, cache, fetchJson } from './content'
import { surahs } from './surahs'

export { surahs }

export interface Ayah { n: number; ar: string; bn: string; notes?: string }
export type QuranSource = 'quranenc' | 'alquran' | 'bundled'
export interface SurahText {
  source: QuranSource
  ayahs: Ayah[]
  /** QuranEnc translation version; their terms require showing it and staying current. */
  version?: string
}

export const isBundled = (id: number) => id === 1 || id === 67 || id >= 93

function checked(id: number, text: SurahText): SurahText {
  const ok = text.ayahs.length === surahs[id - 1]!.count && text.ayahs.every((a, i) => a.n === i + 1 && !!a.ar && typeof a.bn === 'string')
  if (!ok) throw new Error('unexpected response')
  return text
}

const VERSION_KEY = 'quranenc:version'
const cachedVersion = async () => (await cache.items.get(VERSION_KEY).catch(() => undefined))?.value as string | undefined

let versionCheck: Promise<void> | undefined
/** Once per visit, in the background: cached text is refreshed after QuranEnc publishes a new version. */
function checkVersion() {
  versionCheck ??= fetchJson('https://quranenc.com/api/v1/translations/list/bn')
    .then(async (j) => {
      const list = (j as { translations?: Array<{ key: string; version: string }> }).translations
      const version = list?.find((t) => t.key === 'bengali_zakaria')?.version
      if (version) await cache.items.put({ key: VERSION_KEY, value: String(version) })
    })
    .catch(() => { versionCheck = undefined })
  return versionCheck
}

async function fromQuranEnc(id: number): Promise<SurahText> {
  const j = (await fetchJson(`https://quranenc.com/api/v1/translation/sura/bengali_zakaria/${id}`)) as {
    result: Array<{ aya: string; arabic_text: string; translation: string; footnotes?: string | null }>
  }
  const ayahs = j.result.map((r) => ({ n: Number(r.aya), ar: r.arabic_text, bn: r.translation, ...(r.footnotes ? { notes: r.footnotes } : {}) }))
  await checkVersion()
  return checked(id, { source: 'quranenc', ayahs, version: await cachedVersion() })
}

async function fromAlQuran(id: number): Promise<SurahText> {
  const j = (await fetchJson(`https://api.alquran.cloud/v1/surah/${id}/editions/quran-uthmani,bn.bengali`)) as {
    data: Array<{ ayahs: Array<{ numberInSurah: number; text: string }> }>
  }
  const [ar, bn] = j.data
  return checked(id, { source: 'alquran', ayahs: ar!.ayahs.map((a, i) => ({ n: a.numberInSurah, ar: a.text, bn: bn!.ayahs[i]!.text })) })
}

const fromBundle = async (id: number) => checked(id, { source: 'bundled', ayahs: (await bundled(`quran/${id}.json`)) as Ayah[] })

/**
 * Current QuranEnc copy from the cache; else QuranEnc; else any cached copy; else AlQuran Cloud;
 * else the bundled surah. Bundled text is never written to the cache.
 */
export async function loadSurah(id: number): Promise<SurahText> {
  const key = `quran2:${id}`
  const hit = (await cache.items.get(key).catch(() => undefined))?.value as SurahText | undefined
  if (hit?.source === 'quranenc') {
    void checkVersion()
    const latest = await cachedVersion()
    if (!latest || hit.version === latest) return hit
  }
  const store = async (value: SurahText) => {
    await cache.items.put({ key, value }).catch(() => undefined)
    return value
  }
  try {
    return await fromQuranEnc(id).then(store)
  } catch (error) {
    if (hit) return hit
    try {
      return await fromAlQuran(id).then(store)
    } catch {
      if (isBundled(id)) return fromBundle(id)
      throw error
    }
  }
}

/** The basmalah is shown from the bundled Al-Fatiha, so it never needs the network. */
export const loadBasmalah = () => fromBundle(1).then((s) => s.ayahs[0]!.ar)
