import index from '../../content/quranIndex.json'
import { addDays, fromDateKey, toDateKey } from '../../lib/date'
import { surahs } from '../../services/surahs'

export interface AyahRef { surah: number; ayah: number }
export const TOTAL_PAGES = 604

export const refKey = (r: AyahRef) => `${r.surah}:${r.ayah}`

export function isRef(value: unknown): value is AyahRef {
  const r = value as AyahRef | null
  const surah = r && surahs[r.surah - 1]
  return !!surah && Number.isInteger(r.ayah) && r.ayah >= 1 && r.ayah <= surah.count
}

export function parseRef(text: string): AyahRef | null {
  const [surah, ayah] = text.split(':').map(Number)
  const ref = { surah: surah!, ayah: ayah! }
  return isRef(ref) ? ref : null
}

/** Position 1..6236 in the whole Quran. */
export const globalNumber = (r: AyahRef) => surahs[r.surah - 1]!.before + r.ayah
export const TOTAL_AYAHS = globalNumber({ surah: 114, ayah: 6 })

const toGlobal = (pair: number[]) => globalNumber({ surah: pair[0]!, ayah: pair[1]! })
const juzStarts = index.juz.map(toGlobal)
const pageStarts = index.pages.map(toGlobal)

export function fromGlobal(n: number): AyahRef {
  const surah = surahs.findLast((s) => s.before < n)!
  return { surah: surah.id, ayah: n - surah.before }
}

const containing = (starts: number[], n: number) => starts.findLastIndex((s) => s <= n) + 1
export const juzOf = (r: AyahRef) => containing(juzStarts, globalNumber(r))
export const pageOf = (r: AyahRef) => containing(pageStarts, globalNumber(r))
export const pageStart = (page: number) => fromGlobal(pageStarts[page - 1]!)

/** The part of each surah that falls in a juz, in order. */
export function juzSegments(juz: number): Array<{ surah: number; from: number; to: number }> {
  const first = fromGlobal(juzStarts[juz - 1]!)
  const last = fromGlobal((juzStarts[juz] ?? TOTAL_AYAHS + 1) - 1)
  return Array.from({ length: last.surah - first.surah + 1 }, (_, i) => {
    const surah = first.surah + i
    return { surah, from: surah === first.surah ? first.ayah : 1, to: surah === last.surah ? last.ayah : surahs[surah - 1]!.count }
  })
}

export const rangeRefs = (surah: number, from: number, to: number): AyahRef[] => Array.from({ length: to - from + 1 }, (_, i) => ({ surah, ayah: from + i }))

/** Whole pages finished once everything up to and including this ayah has been read. */
export function pagesThrough(r: AyahRef): number {
  const n = globalNumber(r)
  return n === TOTAL_AYAHS ? TOTAL_PAGES : containing(pageStarts, n + 1) - 1
}

/* ---- Khatam planner ---- */

export interface Khatam {
  start: string
  days: number
  /** Pages finished, 0..604. */
  done: number
  /** Pages finished before the most recent day with progress, so that day's target stays fixed. */
  day: { date: string; from: number }
}

export const MAX_KHATAM_DAYS = 730
const int = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

/** Stored values may come from a hand-edited backup. */
export function readKhatam(value: unknown): Khatam | null {
  const k = value as Khatam | null
  if (!k || typeof k.start !== 'string' || !fromDateKey(k.start) || !int(k.days, 1, MAX_KHATAM_DAYS) || !int(k.done, 0, TOTAL_PAGES)) return null
  if (!k.day || typeof k.day.date !== 'string' || !int(k.day.from, 0, TOTAL_PAGES)) return null
  return k
}

export const newKhatam = (start: string, days: number): Khatam => ({ start, days, done: 0, day: { date: start, from: 0 } })

export function setProgress(k: Khatam, done: number, today: string): Khatam {
  const next = Math.round(Math.min(TOTAL_PAGES, Math.max(0, done)))
  const from = k.day.date === today ? k.day.from : k.done
  // A correction downwards must not leave "today" starting beyond the new total.
  return { ...k, done: next, day: { date: today, from: Math.min(from, next) } }
}

const dayNumber = (key: string) => Math.round(fromDateKey(key)!.getTime() / 86_400_000)

export function khatamToday(k: Khatam, today: string) {
  const elapsed = dayNumber(today) - dayNumber(k.start)
  const daysLeft = Math.max(1, k.days - Math.max(0, elapsed))
  const from = k.day.date === today ? k.day.from : k.done
  const target = Math.ceil((TOTAL_PAGES - from) / daysLeft)
  const until = Math.min(TOTAL_PAGES, from + target)
  /** Pages that an even pace would have finished by the end of yesterday. */
  const expected = Math.floor((TOTAL_PAGES * Math.min(k.days, Math.max(0, elapsed))) / k.days)
  return {
    notStarted: elapsed < 0,
    overdue: elapsed >= k.days && k.done < TOTAL_PAGES,
    complete: k.done >= TOTAL_PAGES,
    dayIndex: Math.min(k.days, Math.max(1, elapsed + 1)),
    daysLeft,
    target,
    from,
    until,
    todayDone: k.done >= until,
    behind: Math.max(0, expected - k.done),
    endDate: toDateKey(addDays(fromDateKey(k.start)!, k.days - 1)),
  }
}

/* ---- Recitation ---- */

export interface Step { index: number; plays: number }
/** `repeat` is how many times each ayah is played; 0 means until stopped. Returns null at the end. */
export function afterEnd(step: Step, repeat: number, length: number): Step | null {
  if (repeat === 0 || step.plays < repeat) return { index: step.index, plays: step.plays + 1 }
  return step.index + 1 < length ? { index: step.index + 1, plays: 1 } : null
}
