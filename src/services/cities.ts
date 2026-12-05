import { isTimeZone } from '../lib/timezone'
import { bundled } from './content'
import { validCoordinates } from './location'
import type { Place } from './prayer'

export interface City extends Place { country: string }

/** Bundled with the app, so searching sends nothing to any server. */
export async function loadCities(): Promise<City[]> {
  const rows = await bundled('cities.json')
  if (!Array.isArray(rows)) throw new Error('bad city list')
  return rows.flatMap((row: unknown) => {
    const [name, country, lat, lng, timeZone] = row as [string, string, number, number, string]
    return typeof name === 'string' && validCoordinates(lat, lng) && isTimeZone(timeZone) ? [{ name, nameEn: name, country, lat, lng, timeZone }] : []
  })
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Names starting with the query come first; list order (Bangladesh, then size) is kept within each group. */
export function searchCities(cities: City[], query: string, limit = 8): City[] {
  const q = fold(query.trim())
  if (q.length < 2) return []
  const starts: City[] = []
  const contains: City[] = []
  for (const city of cities) {
    const name = fold(city.nameEn)
    if (name.startsWith(q)) starts.push(city)
    else if (name.includes(q)) contains.push(city)
  }
  return [...starts, ...contains].slice(0, limit)
}
