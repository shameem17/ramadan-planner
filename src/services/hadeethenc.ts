import { bundled } from './content'

/** HadeethEnc.com Bengali encyclopedia, bundled with the app (see scripts/build-hadeethenc.mjs). */
export interface EncHadith {
  id: number; title: string; ar: string; bn: string; explanation: string; benefits: string
  grade: string; gradeAr: string; takhrij: string; takhrijAr: string
  /** The source's own Arabic opening naming the narrator; empty when it gives none. */
  intro: string
}
export interface EncItem { id: number; title: string; grade: string; categories: number[]; chunk: number; daily: boolean }
export interface EncCategory { id: number; title: string; parent: number }
export interface EncIndex { version: string; updated: string; info: string; categories: EncCategory[]; items: EncItem[] }

type RawIndex = Omit<EncIndex, 'categories' | 'items'> & { categories: Array<[number, string, number]>; items: Array<[number, string, string, number[], number, number]> }

const memo = new Map<string, Promise<unknown>>()
/** Forget parsed files, so the next read goes through the service worker again. */
export const forgetLoaded = () => memo.clear()
function once<T>(path: string, parse: (raw: unknown) => T): Promise<T> {
  let hit = memo.get(path) as Promise<T> | undefined
  if (!hit) {
    hit = bundled(path).then(parse)
    hit.catch(() => memo.delete(path))
    memo.set(path, hit)
  }
  return hit
}

export const loadIndex = () => once('hadeethenc/index.json', (value): EncIndex => {
  const raw = value as RawIndex
  return {
    ...raw,
    categories: raw.categories.map(([id, title, parent]) => ({ id, title, parent })),
    items: raw.items.map(([id, title, grade, categories, chunk, daily]) => ({ id, title, grade, categories, chunk, daily: daily === 1 })),
  }
})

const loadChunk = (n: number) => once(`hadeethenc/${n}.json`, (v) => v as EncHadith[])

export async function loadHadith(ids: number[]): Promise<EncHadith[]> {
  const index = await loadIndex()
  return Promise.all(ids.map(async (id) => {
    const item = index.items.find((i) => i.id === id)
    const found = item && (await loadChunk(item.chunk)).find((h) => h.id === id)
    if (!found) throw new Error(`hadith ${id} not found`)
    return found
  }))
}

export async function loadAllHadith(): Promise<EncHadith[]> {
  const index = await loadIndex()
  const chunks = [...new Set(index.items.map((i) => i.chunk))]
  return (await Promise.all(chunks.map(loadChunk))).flat()
}

export const encLink = (id: number) => `https://hadeethenc.com/bn/browse/hadith/${id}`
