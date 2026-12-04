// Writes juz and page start positions (Madani mushaf, 604 pages) from the public-domain
// (Unlicense) fawazahmed0/quran-api metadata. Run: node scripts/build-quran-index.mjs
import { writeFile } from 'node:fs/promises'

const res = await fetch('https://raw.githubusercontent.com/fawazahmed0/quran-api/1/info.json')
if (!res.ok) throw new Error(`HTTP ${res.status}`)
const info = await res.json()
const juz = info.juzs.references.map((r) => [r.start.chapter, r.start.verse])
const pages = []
for (const chapter of info.chapters) {
  for (const v of chapter.verses) if (!pages[v.page - 1]) pages[v.page - 1] = [chapter.chapter, v.verse]
}
if (juz.length !== 30 || pages.length !== 604 || pages.includes(undefined)) throw new Error('unexpected metadata')
await writeFile('src/content/quranIndex.json', JSON.stringify({ juz, pages }))
console.log('quran index built')
