/*
 * Copies the encyclopedia entries that duas quote into a small file, so duas work offline without the
 * 12 MB download. Text is copied unaltered. Run after changing dua references or the encyclopedia.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const dir = 'public/content/hadeethenc'
const ids = [...new Set([...readFileSync('src/features/duas/data.ts', 'utf8').matchAll(/\benc: (\d+)/g)].map((m) => Number(m[1])))]
const index = JSON.parse(readFileSync(`${dir}/index.json`, 'utf8'))
const entries = ids.map((id) => {
  const item = index.items.find((i) => i[0] === id)
  const found = item && JSON.parse(readFileSync(`${dir}/${item[4]}.json`, 'utf8')).find((h) => h.id === id)
  if (!found) throw new Error(`hadith ${id} not found`)
  return found
})
writeFileSync('public/content/duas-enc.json', JSON.stringify(entries))
console.log(`${entries.length} entries`)
