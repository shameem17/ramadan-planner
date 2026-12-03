import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { excerpt } from './data'

it('cuts the iftar dua out of the narration without altering it', () => {
  const full = JSON.parse(readFileSync('public/content/duas-hadith.json', 'utf8'))['abudawud/2357'].ar as string
  const cut = excerpt(full, 'ذهب', 'شاء الله')
  expect(cut.length).toBeLessThan(full.length / 2)
  expect(full).toContain(cut)
})

it('cuts the Laylat al-Qadr dua out of its narration', () => {
  const full = JSON.parse(readFileSync('public/content/duas-hadith.json', 'utf8'))['tirmidhi/3513'].ar as string
  const cut = excerpt(full, 'اللهم', 'عني')
  expect(cut.length).toBeLessThan(full.length / 2)
  expect(full).toContain(cut)
})
