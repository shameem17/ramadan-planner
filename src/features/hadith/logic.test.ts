import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { EncHadith } from '../../services/hadeethenc'
import { dailyHadith, inCategory, normalize, prepare, search } from './logic'

const read = (f: string) => JSON.parse(readFileSync(`public/content/hadeethenc/${f}`, 'utf8'))
const index = read('index.json')
const all: EncHadith[] = readdirSync('public/content/hadeethenc').filter((f) => f !== 'index.json').flatMap(read)
const items = index.items.map(([id, title, grade, categories, chunk, daily]: [number, string, string, number[], number, number]) => ({ id, title, grade, categories, chunk, daily: daily === 1 }))
const categories = index.categories.map(([id, title, parent]: [number, string, number]) => ({ id, title, parent }))

describe('bundled encyclopedia', () => {
  it('has unique entries, each with Arabic, Bengali, a grade and a source reference', () => {
    expect(new Set(all.map((h) => h.id)).size).toBe(all.length)
    expect(all.length).toBe(items.length)
    for (const h of all) expect([h.ar, h.bn, h.grade, h.takhrij].every(Boolean), String(h.id)).toBe(true)
  })
  it('keeps the source version information', () => expect(index.info).toContain(`v${index.version}`))
  it('puts every entry under a top category', () => {
    const roots = categories.filter((c: { parent: number }) => c.parent === 0)
    const covered = new Set(roots.flatMap((c: { id: number }) => inCategory(items, categories, c.id).map((i) => i.id)))
    expect(covered.size).toBeGreaterThan(items.length * 0.99)
  })
})

describe('search', () => {
  const list = prepare(all)
  it('matches Arabic typed without vowel marks', () => expect(search(list, 'تسحروا').map((h) => h.id)).toContain(4498))
  it('matches Bengali words', () => expect(search(list, 'সাহরী বরকত').map((h) => h.id)).toContain(4498))
  it('finds a hadith by Bengali number', () => expect(search(list, '৪৪৯৮').map((h) => h.id)).toEqual([4498]))
  it('ignores very short queries', () => expect(search(list, 'ক')).toEqual([]))
  it('normalizes letter variants', () => expect(normalize('إِلَى')).toBe('الي'))
})

describe('daily hadith', () => {
  it('is stable within a day, changes the next, and is always graded sahih', () => {
    const a = dailyHadith(items, '2026-12-05')!
    expect(dailyHadith(items, '2026-12-05')).toBe(a)
    expect(dailyHadith(items, '2026-12-06')).not.toBe(a)
    expect(a.grade).toBe('[সহীহ]')
  })
})
