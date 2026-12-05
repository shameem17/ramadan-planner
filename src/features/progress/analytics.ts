import { goalValue, summarise } from '../../db/stats'
import { PRAYERS, type Goal, type Prayer, type SalahState } from '../../db/schema'
import { ramadanSeason, toDateKey, addDays } from '../../lib/date'
import { habitDone, periodSummary, recordsByDate, type AllRecords, type DayRecords } from '../tracker/logic'

/*
 * All Progress and report figures come from here, computed from locally stored records only.
 * Rules: "not recorded" is never treated as "missed"; categories are never merged into a score.
 */

export type PeriodKind = 'ramadan' | 'previous' | '7' | '30'

export interface Period {
  kind: PeriodKind
  /** Hijri year for a Ramadan period. */
  year?: number
  /** Every day of the period, including days that have not arrived. */
  calendar: string[]
  /** Days that are counted: elapsed days of the period. */
  dates: string[]
}

const hasRecord = (all: AllRecords, date: string) =>
  [all.fasting, all.salah, all.quranLog, all.dailyWorship, all.goodDeeds, all.habitLog].some((rows) => rows.some((r) => r.date === date))

/**
 * Elapsed days of a Ramadan. The 30th day of a 29-day calendar month depends on the moon,
 * so it is counted only when something was recorded on it.
 */
export const countedRamadanDates = (all: AllRecords, keys: string[], length: number, today: string) =>
  keys.filter((d, i) => d <= today && (i < length || hasRecord(all, d)))

export function resolvePeriod(kind: PeriodKind, today: Date, offset: number, all: AllRecords): Period {
  const todayKey = toDateKey(today)
  if (kind === 'ramadan' || kind === 'previous') {
    const season = ramadanSeason(today, offset, kind === 'previous' ? 1 : 0)
    const keys = season.days.map(toDateKey)
    const dates = countedRamadanDates(all, keys, season.length, todayKey)
    const calendar = keys.filter((d, i) => i < season.length || dates.includes(d))
    return { kind, year: season.year, calendar, dates }
  }
  const dates = Array.from({ length: Number(kind) }, (_, i) => toDateKey(addDays(today, i + 1 - Number(kind))))
  return { kind, calendar: dates, dates }
}

/** Seven-day blocks. A Ramadan is split from day 1; a rolling window is split back from today. */
export function weeksOf(period: Period): string[][] {
  const days = period.calendar
  const lead = period.kind === 'ramadan' || period.kind === 'previous' ? 0 : days.length % 7
  const weeks = lead ? [days.slice(0, lead)] : []
  for (let i = lead; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  return weeks
}

export function longestRun(flags: boolean[]): number {
  let best = 0, run = 0
  for (const f of flags) {
    run = f ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

/** Run ending at the last day. An unfinished last day (today) does not break it. */
export function currentRun(flags: boolean[], lastIsOpen: boolean): number {
  let i = flags.length - 1
  if (lastIsOpen && i >= 0 && !flags[i]) i--
  let run = 0
  while (i >= 0 && flags[i--]) run++
  return run
}

const round = (n: number) => Math.round(n * 100) / 100

export type SalahCounts = Record<SalahState | 'none', number>

function countStates(days: DayRecords[], prayers: readonly Prayer[]): SalahCounts {
  const counts: SalahCounts = { jamaah: 0, onTime: 0, qada: 0, none: 0 }
  for (const d of days) for (const p of prayers) counts[d.salah?.[p] ?? 'none']++
  return counts
}

export function dayRows(all: AllRecords, dates: string[]) {
  const at = recordsByDate(all)
  return dates.map((date) => {
    const d = at(date)
    const habits = d.habits.filter((h) => habitDone(h, d.habitLog.find((l) => l.habitId === h.id)))
    return {
      date,
      salah: d.salah,
      ...countStates([d], PRAYERS),
      fasting: d.fasting?.status,
      pages: d.quran?.pages ?? 0,
      juz: d.quran?.juz ?? 0,
      minutes: d.quran?.minutes ?? 0,
      listenMinutes: d.quran?.listenMinutes ?? 0,
      taraweeh: d.salah?.taraweeh ?? 0,
      tahajjud: !!d.salah?.tahajjud,
      sadaqah: d.deeds.filter((x) => x.type === 'sadaqah').length,
      deeds: d.deeds.filter((x) => x.type !== 'sadaqah').length,
      habitsDone: habits.map((h) => h.id),
    }
  })
}
export type DayRow = ReturnType<typeof dayRows>[number]

export function goalProgress(all: AllRecords, goals: Goal[], dates: string[]) {
  const s = summarise(all, dates)
  const items = goals.map((goal) => {
    const value = round(goalValue(goal, s))
    return { goal, value, reached: value >= goal.target, ratio: goal.target > 0 ? Math.min(1, value / goal.target) : 0 }
  })
  return { items, reached: items.filter((i) => i.reached).length }
}

export function analyse(all: AllRecords, goals: Goal[], dates: string[], today: string) {
  const base = periodSummary(all, dates)
  const rows = dayRows(all, dates)
  const at = recordsByDate(all)
  const days = dates.map(at)
  const open = dates[dates.length - 1] === today
  const complete = rows.map((r) => r.none === 0)
  const fasted = rows.map((r) => r.fasting === 'fasted')
  const read = rows.filter((r) => r.pages || r.juz || r.minutes)
  const withPages = rows.filter((r) => r.pages > 0)
  let running = 0
  const inRange = new Set(dates)
  return {
    ...base,
    rows,
    fasting: {
      ...base.fasting,
      unrecorded: rows.filter((r) => !r.fasting).length,
      longest: longestRun(fasted),
    },
    salah: {
      ...base.salah,
      none: base.salah.total - base.salah.done,
      byPrayer: PRAYERS.map((prayer) => ({ prayer, ...countStates(days, [prayer]) })),
      completeDays: complete.filter(Boolean).length,
      longest: longestRun(complete),
      /** Only meaningful while the period reaches today. */
      current: open ? currentRun(complete, true) : null,
    },
    quran: {
      readingDays: read.length,
      listeningDays: rows.filter((r) => r.listenMinutes).length,
      averagePages: withPages.length ? round(base.totals.pages / withPages.length) : 0,
      best: withPages.reduce<{ date: string; pages: number } | null>((b, r) => (!b || r.pages > b.pages ? { date: r.date, pages: r.pages } : b), null),
      cumulative: rows.map((r) => ({ date: r.date, total: (running = round(running + r.pages)) })),
    },
    tahajjudNights: base.voluntaryDays.tahajjud,
    taraweehNights: base.voluntaryDays.taraweeh,
    deedList: all.goodDeeds.filter((d) => inRange.has(d.date)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)),
    deedDays: rows.filter((r) => r.sadaqah + r.deeds > 0).length,
    goals: goalProgress(all, goals, dates),
  }
}
export type Analysis = ReturnType<typeof analyse>
