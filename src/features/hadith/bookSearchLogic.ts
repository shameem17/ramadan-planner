import { type BookId, type Hadith, type SavedSection, sectionsOf, BOOKS } from '../../services/hadith'
import { normalize } from './logic'

export interface BookEntry { book: BookId; section: number; hadith: Hadith; text: string }
export interface ChapterHit { book: BookId; section: number; name: string }

/** Comparison form of every saved hadith; the displayed text is never altered. */
export const prepareBooks = (sections: SavedSection[]): BookEntry[] =>
  sections.flatMap((s) => s.hadiths.map((hadith) => ({ book: s.book, section: s.section, hadith, text: normalize(`${hadith.bn} ${hadith.ar}`) })))

const queryWords = (query: string) => {
  const q = normalize(query)
  return q.length >= 2 || /^\d$/.test(q) ? q.split(' ') : []
}

/** A bare number matches that hadith number in every book; otherwise every word must appear. */
export function searchBooks(entries: BookEntry[], query: string): BookEntry[] {
  const words = queryWords(query)
  if (!words.length) return []
  if (words.length === 1 && /^\d+$/.test(words[0]!)) return entries.filter((e) => e.hadith.n === Number(words[0]))
  return entries.filter((e) => words.every((w) => e.text.includes(w)))
}

/** Chapter titles (English, as the source names them) across all six books. Works without any saved chapter. */
export function searchChapters(query: string): ChapterHit[] {
  const words = queryWords(query)
  if (!words.length || /^\d+$/.test(words[0]!)) return []
  return BOOKS.flatMap((b) => sectionsOf(b.id).filter(([, name]) => words.every((w) => normalize(name).includes(w))).map(([section, name]) => ({ book: b.id, section, name })))
}

/** A short piece of the Bengali text around the first matching word, for the result list. */
export function excerpt(text: string, query: string, length = 160): string {
  const lower = text.toLowerCase()
  const at = queryWords(query).map((w) => lower.indexOf(w)).find((i) => i >= 0) ?? 0
  const start = Math.max(0, at - 40)
  const piece = text.slice(start, start + length)
  return `${start > 0 ? '…' : ''}${piece}${start + length < text.length ? '…' : ''}`
}
