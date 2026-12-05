// Builds public/content/hadeethenc from the HadeethEnc.com Bengali export. Cell text is copied unaltered
// (HadeethEnc terms: no changes, credit the source, keep the version information).
// The export is read from a pinned third-party mirror and checked against its published SHA-256.
// Run: node scripts/build-hadeethenc.mjs   (behind a proxy: NODE_USE_ENV_PROXY=1)
import { createHash } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'

const BASE = 'https://raw.githubusercontent.com/Younes12345698/hadeethenc-mirror/429f7bd041246a943751121590287c7877b15372/data/v1'
const get = async (path) => {
  const res = await fetch(`${BASE}/${path}`)
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}
const index = JSON.parse(await get('index.json'))
async function language(code) {
  const meta = Object.values(index.languages).find((l) => (l.lang ?? l.code) === code)
  const path = (meta.file ?? meta.path ?? `hadeeths/${code}-${meta.version}.json.gz`).replace(/^data\/v1\//, '')
  const bytes = await get(path)
  const sum = createHash('sha256').update(bytes).digest('hex')
  if (meta.sha256 !== sum) throw new Error(`${code}: checksum mismatch`)
  return JSON.parse(gunzipSync(bytes))
}

const [bn, ar] = [await language('bn'), await language('ar')]
const CHUNK = 100
const rows = bn.rows.map((r) => Object.fromEntries(bn.fields.map((f, i) => [f, String(r[i] ?? '')])))
  .sort((a, b) => Number(a.id) - Number(b.id))
const extra = (id) => ar.extra[id] ?? []
const used = new Set(rows.flatMap((r) => (extra(r.id)[2] ?? []).map(String)))
for (const id of [...used]) for (let p = ar.parents[id]; p; p = ar.parents[p]) used.add(String(p))
const titles = new Map(bn.categories.map(([id, title]) => [String(id), title]))
const categories = [...used].filter((id) => titles.has(id)).sort((a, b) => a - b)
  .map((id) => [Number(id), titles.get(id), Number(ar.parents[id] ?? 0)])

const out = 'public/content/hadeethenc'
await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
const items = []
for (let c = 0; c * CHUNK < rows.length; c++) {
  const part = rows.slice(c * CHUNK, (c + 1) * CHUNK)
  await writeFile(`${out}/${c}.json`, JSON.stringify(part.map((r) => ({
    id: Number(r.id), title: r.title, ar: r.hadith_text_ar, bn: r.hadith_text, explanation: r.explanation,
    benefits: r.benefits, grade: r.grade, gradeAr: r.grade_ar, takhrij: r.takhrij, takhrijAr: r.takhrij_ar,
    intro: extra(r.id)[1] ?? '',
  }))))
  for (const r of part) {
    const daily = r.grade === '[সহীহ]' && r.hadith_text.length <= 450 && r.hadith_text_ar.length <= 450
    items.push([Number(r.id), r.title, r.grade, (extra(r.id)[2] ?? []).map(Number), c, daily ? 1 : 0])
  }
}
await writeFile(`${out}/index.json`, JSON.stringify({ version: bn.version, updated: bn.updated, info: bn.info, categories, items }))
console.log(`HadeethEnc ${bn.version}: ${rows.length} hadith, ${categories.length} categories`)
