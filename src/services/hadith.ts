import sections from '../content/hadithSections.json'
import { bundled, cached, cachedEntries, fetchJson } from './content'

export interface Hadith { n: number; ar: string; bn: string; grades: Array<{ name: string; grade: string }> }

export const BOOKS = [
  { id: 'bukhari', bn: 'সহিহ বুখারি', en: 'Sahih al-Bukhari' },
  { id: 'muslim', bn: 'সহিহ মুসলিম', en: 'Sahih Muslim' },
  { id: 'abudawud', bn: 'সুনানে আবু দাউদ', en: 'Sunan Abi Dawud' },
  { id: 'tirmidhi', bn: 'জামে তিরমিজি', en: 'Jamiʻ at-Tirmidhi' },
  { id: 'nasai', bn: 'সুনানে নাসায়ি', en: 'Sunan an-Nasaʼi' },
  { id: 'ibnmajah', bn: 'সুনানে ইবনে মাজাহ', en: 'Sunan Ibn Majah' },
] as const
export type BookId = (typeof BOOKS)[number]['id']
export const findBook = (id: string | undefined) => BOOKS.find((b) => b.id === id)
export const sectionsOf = (book: BookId) => (sections as unknown as Record<BookId, Array<[number, string]>>)[book]

/** Chapters people look for in Ramadan. Bengali titles are our editorial translation. */
export const RAMADAN_SECTIONS: Array<{ book: BookId; section: number; bn: string; en: string }> = [
  { book: 'bukhari', section: 30, bn: 'রোজা', en: 'Fasting' },
  { book: 'bukhari', section: 31, bn: 'রমজানে রাতের নামাজ (তারাবিহ)', en: 'Taraweeh' },
  { book: 'bukhari', section: 32, bn: 'লাইলাতুল কদরের মর্যাদা', en: 'Virtue of Laylat al-Qadr' },
  { book: 'bukhari', section: 33, bn: 'ইতিকাফ', en: 'Iʻtikaf' },
  { book: 'muslim', section: 13, bn: 'রোজা', en: 'Fasting' },
  { book: 'abudawud', section: 14, bn: 'রোজা', en: 'Fasting' },
  { book: 'tirmidhi', section: 8, bn: 'রোজা', en: 'Fasting' },
]

const SOURCES = ['https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions', 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions']
interface RawSection { hadiths: Array<{ hadithnumber: number; text: string; grades?: Hadith['grades'] }> }

async function remote(base: string, book: BookId, section: number): Promise<Hadith[]> {
  const [bn, ar] = (await Promise.all(['ben', 'ara'].map((l) => fetchJson(`${base}/${l}-${book}/sections/${section}.json`)))) as [RawSection, RawSection]
  const valid = (s: RawSection) => !!s.hadiths?.length && s.hadiths.every((h) => typeof h.hadithnumber === 'number' && typeof h.text === 'string')
  if (!valid(bn) || !valid(ar)) throw new Error('unexpected response')
  const arabic = new Map(ar.hadiths.map((h) => [h.hadithnumber, h.text]))
  return bn.hadiths.map((h) => ({ n: h.hadithnumber, ar: arabic.get(h.hadithnumber) ?? '', bn: h.text, grades: Array.isArray(h.grades) ? h.grades : [] }))
}

export const isBundledSection = (book: BookId, section: number) => book === 'bukhari' && section === 30

export interface SavedSection { book: BookId; section: number; hadiths: Hadith[] }
const isHadith = (h: unknown): h is Hadith => typeof h === 'object' && h !== null && typeof (h as Hadith).n === 'number' && typeof (h as Hadith).bn === 'string' && typeof (h as Hadith).ar === 'string'

/** Chapters already on this device (saved earlier, plus the bundled one). Nothing is fetched. */
export async function savedSections(): Promise<SavedSection[]> {
  const out: SavedSection[] = []
  for (const { key, value } of await cachedEntries('hadith:')) {
    const [, book, section] = key.split(':')
    if (!BOOKS.some((b) => b.id === book) || !Array.isArray(value) || !value.every(isHadith)) continue
    out.push({ book: book as BookId, section: Number(section), hadiths: value })
  }
  if (!out.some((s) => s.book === 'bukhari' && s.section === 30)) {
    try { out.push({ book: 'bukhari', section: 30, hadiths: await loadSection('bukhari', 30) }) } catch { /* The bundled copy missing only means one chapter less to search. */ }
  }
  return out
}

/**
 * Saves every chapter of a book on this device so it can be searched. Each chapter is one request that
 * reveals only the book and chapter number. Returns the chapters that could not be fetched.
 */
export async function saveBook(book: BookId, { signal, onProgress }: { signal: AbortSignal; onProgress: (done: number, total: number) => void }): Promise<number[]> {
  const have = new Set((await savedSections()).filter((s) => s.book === book).map((s) => s.section))
  const todo = sectionsOf(book).map(([n]) => n).filter((n) => !have.has(n))
  const failed: number[] = []
  let done = 0
  onProgress(0, todo.length)
  const queue = [...todo]
  const worker = async () => {
    for (let n = queue.shift(); n !== undefined && !signal.aborted; n = queue.shift()) {
      try { await loadSection(book, n) } catch { failed.push(n) }
      onProgress(++done, todo.length)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  return failed
}

export function loadSection(book: BookId, section: number): Promise<Hadith[]> {
  if (isBundledSection(book, section)) return bundled('hadith/bukhari-30.json') as Promise<Hadith[]>
  return cached(`hadith:${book}:${section}`, SOURCES.map((base) => () => remote(base, book, section)))
}
