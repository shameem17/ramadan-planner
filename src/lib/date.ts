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

export type HijriCalendar = 'islamic-umalqura' | 'islamic-civil'

/*
 * A browser without an Islamic calendar silently formats Gregorian dates, so the calendar that was
 * actually applied is checked before anything is read from it.
 */
function createHijriFormat(): { calendar: HijriCalendar; format: Intl.DateTimeFormat } | null {
  for (const calendar of ['islamic-umalqura', 'islamic-civil'] as const) {
    const format = new Intl.DateTimeFormat(`en-US-u-ca-${calendar}-nu-latn`, { year: 'numeric', month: 'numeric', day: 'numeric' })
    if (format.resolvedOptions().calendar === calendar) return { calendar, format }
  }
  return null
}
const hijri = createHijriFormat()

/** The calendar in use: Umm al-Qura, or the arithmetical civil calendar where it is missing. */
export const hijriCalendar: HijriCalendar | null = hijri?.calendar ?? null

/**
 * Hijri date of a civil date. `offset` corrects for local moon sighting. Which civil date to pass
 * (location timezone, Maghrib boundary) is the caller's decision.
 */
export function toHijri(date: Date, offset = 0): HijriDate {
  if (!hijri) throw new Error('Hijri calendar unavailable')
  const parts = hijri.format.formatToParts(addDays(date, offset))
  const read = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10)
  const result = { year: read('year'), month: read('month'), day: read('day') }
  if (!result.year || !result.month || !result.day) throw new Error('Hijri calendar unavailable')
  return result
}

/** All civil dates of the Hijri month containing `date`. */
export function hijriMonthDays(date: Date, offset = 0): Date[] {
  const { day, month } = toHijri(date, offset)
  const first = addDays(date, 1 - day)
  const days: Date[] = []
  for (let d = first; toHijri(d, offset).month === month; d = addDays(d, 1)) days.push(d)
  return days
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

/** Civil dates of the current Ramadan, or of the next one if it is not Ramadan now. */
export function ramadanDates(today: Date, offset = 0): Date[] {
  const status = ramadanStatus(today, offset)
  let start = status.inRamadan ? addDays(today, 1 - status.day) : addDays(today, status.daysUntil)
  // Guard against calendar quirks: walk back to the first day.
  while (toHijri(addDays(start, -1), offset).month === RAMADAN) start = addDays(start, -1)
  const days: Date[] = []
  for (let d = start; toHijri(d, offset).month === RAMADAN; d = addDays(d, 1)) days.push(d)
  return days
}

export interface RamadanSeason {
  year: number
  /** Always 30 civil dates: the calendar month may end after 29, depending on the moon. */
  days: Date[]
  /** Days the Umm al-Qura calendar gives this Ramadan (29 or 30). */
  length: number
}

/** `back` 0 is the current or next Ramadan, 1 the one before it. */
export function ramadanSeason(today: Date, offset = 0, back: 0 | 1 = 0): RamadanSeason {
  let days = ramadanDates(today, offset)
  // A lunar year is 354-355 days, so 360 days earlier is always just before the previous Ramadan.
  if (back) days = ramadanDates(addDays(days[0]!, -360), offset)
  const first = days[0]!
  return { year: toHijri(first, offset).year, days: Array.from({ length: 30 }, (_, i) => addDays(first, i)), length: days.length }
}

/** Parses YYYY-MM-DD as a local date; null for anything that is not a real date. */
export function fromDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!m) return null
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12)
  return toDateKey(date) === key ? date : null
}
