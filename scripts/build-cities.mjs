// Writes the offline city list for manual location selection: every Bangladeshi city in the source,
// plus cities of 150,000+ elsewhere. Data: GeoNames (CC BY 4.0) via all-the-cities.
// Timezones are derived from the coordinates. Run: node scripts/build-cities.mjs
import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const all = require('all-the-cities')
const timeZoneAt = require('@photostructure/tz-lookup')

const rows = all
  .filter((c) => c.country === 'BD' || c.population >= 150_000)
  // Bangladesh first, then by size, so the likeliest match leads.
  .sort((a, b) => Number(b.country === 'BD') - Number(a.country === 'BD') || b.population - a.population)
  .map((c) => {
    const [lng, lat] = c.loc.coordinates
    return [c.name, c.country, +lat.toFixed(2), +lng.toFixed(2), timeZoneAt(lat, lng)]
  })
if (rows.length < 1000 || !rows.some((r) => r[0] === 'Dhaka' && r[4] === 'Asia/Dhaka')) throw new Error('unexpected city data')
await writeFile('public/content/cities.json', JSON.stringify(rows))
console.log(`${rows.length} cities`)
