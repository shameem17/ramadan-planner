import { describe, expect, it } from 'vitest'
import { excerpt, prepareBooks, searchBooks, searchChapters } from './bookSearchLogic'

const entries = prepareBooks([
  { book: 'bukhari', section: 30, hadiths: [{ n: 1901, ar: 'مَنْ صَامَ رَمَضَانَ إِيمَانًا', bn: 'যে ব্যক্তি ঈমানের সাথে রমজানের রোজা রাখে', grades: [] }] },
  { book: 'muslim', section: 13, hadiths: [{ n: 1151, ar: 'الصِّيَامُ جُنَّةٌ', bn: 'রোজা হলো ঢাল', grades: [] }, { n: 1901, ar: 'x', bn: 'অন্য', grades: [] }] },
])

describe('search across saved chapters', () => {
  it('finds Bengali words and Arabic words without their vowel marks', () => {
    expect(searchBooks(entries, 'রোজা').map((e) => e.book)).toEqual(['bukhari', 'muslim'])
    expect(searchBooks(entries, 'صام رمضان').map((e) => e.book)).toEqual(['bukhari'])
  })
  it('requires every word', () => expect(searchBooks(entries, 'রোজা ঢাল').map((e) => e.hadith.n)).toEqual([1151]))
  it('treats a bare number (Bengali digits too) as a hadith number in every book', () => {
    expect(searchBooks(entries, '১৯০১').map((e) => e.book)).toEqual(['bukhari', 'muslim'])
  })
  it('ignores one-letter queries and finds nothing for no match', () => {
    expect(searchBooks(entries, 'র')).toEqual([])
    expect(searchBooks(entries, 'zzzz')).toEqual([])
  })
  it('searches chapter titles of all six books', () => {
    const hits = searchChapters('fasting')
    expect(hits.length).toBeGreaterThan(3)
    expect(new Set(hits.map((h) => h.book)).size).toBeGreaterThan(3)
  })
  it('cuts an excerpt around the match without altering text', () => {
    const long = `${'ক'.repeat(100)} রোজা ${'খ'.repeat(200)}`
    const piece = excerpt(long, 'রোজা')
    expect(piece.startsWith('…')).toBe(true)
    expect(piece).toContain('রোজা')
    expect(excerpt('ছোট রোজা', 'রোজা')).toBe('ছোট রোজা')
  })
})
