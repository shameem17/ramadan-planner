import { readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { CATEGORIES, excerpt, loadDuas } from './data'

// Serve the real bundled files from disk.
vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(url.replace('./', 'public/'), 'utf8')))

it('resolves every dua from source text, with a reference, and fills every category', async () => {
  const duas = await loadDuas()
  expect(new Set(duas.map((d) => d.id)).size).toBe(duas.length)
  for (const d of duas) {
    expect([d.arabic, d.bangla, d.source].every(Boolean), d.id).toBe(true)
    expect(d.arabic, d.id).toContain(d.highlight)
    // Only text published with a verified reviewer may be shown as pronunciation.
    expect(d.pronunciation, d.id).toBeUndefined()
    if (d.link) expect(d.grade, d.id).toBeTruthy()
  }
  for (const c of CATEGORIES) expect(duas.some((d) => d.categories.includes(c.id)), c.id).toBe(true)
})

it('features a phrase, not the whole narration, wherever one is picked', async () => {
  const picked = ['iftar', 'iftar-host', 'morning-evening-lord', 'morning-refuge', 'wellbeing-full', 'harm-name', 'sayyidul-istighfar', 'sujud-forgive', 'qadr', 'blessing-loss', 'new-place', 'help-thank', 'after-food', 'table', 'sleep', 'leave-home', 'mosque', 'toilet-in', 'toilet-out']
  const duas = await loadDuas()
  for (const id of picked) {
    const d = duas.find((x) => x.id === id)!
    expect(d.highlight.length, id).toBeLessThan(d.arabic.length)
  }
  expect(duas.find((x) => x.id === 'sayyidul-istighfar')!.highlight.length).toBeGreaterThan(250)
})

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
