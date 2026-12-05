import type { EncCategory, EncHadith, EncItem } from '../../services/hadeethenc'

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

/** Comparison form only; displayed text is never changed. Drops Arabic vowel marks and unifies letter variants. */
export const normalize = (text: string) =>
  text.normalize('NFC')
    .replace(/[ً-ٰٟؐ-ؚۖ-ۭـ‌‍]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/['‘’"“”]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim()

export type Searchable = { hadith: EncHadith; text: string }
export const prepare = (list: EncHadith[]): Searchable[] =>
  list.map((hadith) => ({ hadith, text: normalize([hadith.title, hadith.bn, hadith.ar, hadith.takhrij].join(' ')) }))

/** A bare number finds that hadith number; otherwise every word must appear. Title matches come first. */
export function search(list: Searchable[], query: string): EncHadith[] {
  const q = normalize(query)
  if (/^\d+$/.test(q)) return list.filter((s) => s.hadith.id === Number(q)).map((s) => s.hadith)
  if (q.length < 2) return []
  const words = q.split(' ')
  const hits = list.filter((s) => words.every((w) => s.text.includes(w))).map((s) => s.hadith)
  const inTitle = (h: EncHadith) => (words.every((w) => normalize(h.title).includes(w)) ? 0 : 1)
  return hits.sort((a, b) => inTitle(a) - inTitle(b))
}

/** The same hadith for a whole civil day, drawn only from short entries graded sahih by the source. */
export function dailyHadith(items: EncItem[], dateKey: string): EncItem | undefined {
  const pool = items.filter((i) => i.daily)
  const day = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000)
  // A prime stride walks the pool so neighbouring days do not give neighbouring numbers.
  return pool[(day * 7919) % pool.length]
}

/** A category and everything under it. */
export function withDescendants(categories: EncCategory[], id: number): Set<number> {
  const all = new Set([id])
  for (let grew = true; grew;) {
    grew = false
    for (const c of categories) if (all.has(c.parent) && !all.has(c.id)) { all.add(c.id); grew = true }
  }
  return all
}

export const inCategory = (items: EncItem[], categories: EncCategory[], id: number) => {
  const ids = withDescendants(categories, id)
  return items.filter((i) => i.categories.some((c) => ids.has(c)))
}
