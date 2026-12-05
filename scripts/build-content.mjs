// Generates the small offline content set in public/content from published datasets.
// Text is copied unaltered. Run: node scripts/build-content.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const quran = JSON.parse(await readFile('node_modules/quran-json/dist/quran_bn.json', 'utf8'))
const BUNDLED = [1, 67, ...Array.from({ length: 22 }, (_, i) => 93 + i)]
const DUA_AYAHS = ['2:127', '2:201', '2:286', '3:8', '7:23', '14:41', '17:24', '20:25', '20:26', '20:27', '20:28', '20:114', '21:87', '23:118', '25:74', '59:10', '3:16', '23:97', '23:98', '27:19', '46:15', '71:28',
  '113:1', '113:2', '113:3', '113:4', '113:5', '114:1', '114:2', '114:3', '114:4', '114:5', '114:6']
const out = 'public/content'
const save = (path, data) => writeFile(`${out}/${path}`, JSON.stringify(data))
await mkdir(`${out}/quran`, { recursive: true })
await mkdir(`${out}/hadith`, { recursive: true })

const verse = (v) => ({ n: v.id, ar: v.text, bn: v.translation })
for (const id of BUNDLED) await save(`quran/${id}.json`, quran[id - 1].verses.map(verse))
await writeFile('src/content/surahMeta.json', JSON.stringify(quran.map((s) => [s.name, s.total_verses, s.type === 'meccan' ? 1 : 0])))
await save(
  'duas-quran.json',
  Object.fromEntries(DUA_AYAHS.map((ref) => {
    const [s, a] = ref.split(':').map(Number)
    return [ref, verse(quran[s - 1].verses[a - 1])]
  })),
)

const BASE = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions'
const get = async (path) => {
  const res = await fetch(`${BASE}/${path}.json`)
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return res.json()
}
const pair = async (path) => {
  const [bn, ar] = await Promise.all([get(`ben-${path}`), get(`ara-${path}`)])
  const arabic = new Map(ar.hadiths.map((h) => [h.hadithnumber, h.text]))
  return bn.hadiths.map((h) => ({ n: h.hadithnumber, ar: arabic.get(h.hadithnumber) ?? '', bn: h.text, grades: h.grades ?? [] }))
}
await save('hadith/bukhari-30.json', await pair('bukhari/sections/30'))
const duaHadith = {}
for (const ref of ['abudawud/2357', 'abudawud/3767', 'abudawud/5090', 'tirmidhi/3451', 'tirmidhi/3513']) {
  duaHadith[ref] = (await pair(ref))[0]
}
await save('duas-hadith.json', duaHadith)

const info = await (await fetch('https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/info.json')).json()
const books = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah']
await writeFile(
  'src/content/hadithSections.json',
  JSON.stringify(Object.fromEntries(books.map((b) => [b, Object.entries(info[b].metadata.sections).filter(([n, name]) => n !== '0' && name).map(([n, name]) => [Number(n), name.trim()])]))),
)
console.log('content built')
