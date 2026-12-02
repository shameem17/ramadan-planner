export const RAMADAN = 9
export const MIN_HIJRI_OFFSET = -2
export const MAX_HIJRI_OFFSET = 2

export interface HijriDate {
  year: number
  /** 1-12 */
  month: number
  day: number
}

/** Local noon of the given civil date shifted by whole days (safe across DST changes). */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12)
}

/** Local civil date as YYYY-MM-DD. Do not use toISOString(): it converts to UTC. */
export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const hijriFormat = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

/**
 * Umm al-Qura calendar date. `offset` corrects for local moon sighting.
 * The date changes at local midnight; the Maghrib boundary arrives with prayer times.
 */
export function toHijri(date: Date, offset = 0): HijriDate {
  const parts = hijriFormat.formatToParts(addDays(date, offset))
  const read = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10)
  const result = { year: read('year'), month: read('month'), day: read('day') }
  if (!result.year || !result.month || !result.day) throw new Error('Hijri calendar unavailable')
  return result
}

export type RamadanStatus = { inRamadan: true; day: number } | { inRamadan: false; daysUntil: number }

export function ramadanStatus(date: Date, offset = 0): RamadanStatus {
  const today = toHijri(date, offset)
  if (today.month === RAMADAN) return { inRamadan: true, day: today.day }
  // A lunar year is at most 355 days.
  for (let i = 1; i <= 356; i++) {
    if (toHijri(addDays(date, i), offset).month === RAMADAN) return { inRamadan: false, daysUntil: i }
  }
  throw new Error('Ramadan not found')
}
