import { PRAYERS, type DailyWorship, type FastingRecord, type GoodDeed, type Habit, type HabitLog, type JournalEntry, type QuranLog, type SalahRecord } from '../../db/schema'

/*
 * Progress is always reported in four separate categories. Obligatory worship, voluntary
 * worship and personal habits are never combined into one score.
 */

export interface DayRecords {
  fasting?: FastingRecord
  salah?: SalahRecord
  quran?: QuranLog
  worship?: DailyWorship
  deeds: GoodDeed[]
  habits: Habit[]
  habitLog: HabitLog[]
}

export function habitDone(habit: Habit, log: HabitLog | undefined): boolean {
  if (!log) return false
  return habit.kind === 'count' ? (log.value ?? 0) >= (habit.target ?? 1) : true
}

export const VOLUNTARY_ITEMS = ['taraweeh', 'tahajjud', 'quranRead', 'quranListen', 'morning', 'evening', 'istighfar', 'durood', 'dua', 'deeds'] as const
export type VoluntaryItem = (typeof VOLUNTARY_ITEMS)[number]

function voluntary(d: Pick<DayRecords, 'salah' | 'quran' | 'worship' | 'deeds'>): Record<VoluntaryItem, boolean> {
  return {
    taraweeh: !!d.salah?.taraweeh,
    tahajjud: !!d.salah?.tahajjud,
    quranRead: !!(d.quran?.pages || d.quran?.juz || d.quran?.minutes),
    quranListen: !!d.quran?.listenMinutes,
    morning: !!d.worship?.morning,
    evening: !!d.worship?.evening,
    istighfar: !!d.worship?.istighfar,
    durood: !!d.worship?.durood,
    dua: !!d.worship?.duaIds?.length,
    deeds: d.deeds.length > 0,
  }
}

export function daySummary(d: DayRecords) {
  const logs = new Map(d.habitLog.map((l) => [l.habitId, l]))
  const count = (list: Habit[]) => list.filter((h) => habitDone(h, logs.get(h.id))).length
  const own = d.habits.filter((h) => h.area === 'worship')
  const personal = d.habits.filter((h) => h.area !== 'worship')
  const items = voluntary(d)
  return {
    salah: { done: PRAYERS.filter((p) => d.salah?.[p]).length, total: PRAYERS.length },
    fasting: d.fasting?.status,
    voluntary: { done: VOLUNTARY_ITEMS.filter((i) => items[i]).length + count(own), total: VOLUNTARY_ITEMS.length + own.length },
    habits: { done: count(personal), total: personal.length },
  }
}
export type DaySummary = ReturnType<typeof daySummary>

export interface AllRecords {
  fasting: FastingRecord[]
  salah: SalahRecord[]
  quranLog: QuranLog[]
  dailyWorship: DailyWorship[]
  goodDeeds: GoodDeed[]
  habits: Habit[]
  habitLog: HabitLog[]
  journal: JournalEntry[]
}

const byDate = <T extends { date: string }>(rows: T[]) => new Map(rows.map((r) => [r.date, r]))
function group<T extends { date: string }>(rows: T[]) {
  const map = new Map<string, T[]>()
  for (const r of rows) map.set(r.date, [...(map.get(r.date) ?? []), r])
  return map
}

export function recordsByDate(all: AllRecords) {
  const fasting = byDate(all.fasting), salah = byDate(all.salah), quran = byDate(all.quranLog), worship = byDate(all.dailyWorship)
  const deeds = group(all.goodDeeds), logs = group(all.habitLog)
  return (date: string): DayRecords => ({
    fasting: fasting.get(date), salah: salah.get(date), quran: quran.get(date), worship: worship.get(date),
    deeds: deeds.get(date) ?? [], habits: all.habits, habitLog: logs.get(date) ?? [],
  })
}

/** Totals over a range of dates, still split by category. */
export function periodSummary(all: AllRecords, dates: string[]) {
  const at = recordsByDate(all)
  const days = dates.map(at)
  const sum = (f: (d: DayRecords) => number) => Math.round(days.reduce((s, d) => s + f(d), 0) * 100) / 100
  const prayers = (state: string) => sum((d) => PRAYERS.filter((p) => d.salah?.[p] === state).length)
  const marks = days.map(voluntary)
  return {
    dayCount: dates.length,
    salah: { done: sum((d) => PRAYERS.filter((p) => d.salah?.[p]).length), total: dates.length * PRAYERS.length, jamaah: prayers('jamaah'), onTime: prayers('onTime'), qada: prayers('qada') },
    fasting: { fasted: sum((d) => +(d.fasting?.status === 'fasted')), notFasting: sum((d) => +(d.fasting?.status === 'notFasting')), madeUp: sum((d) => +(d.fasting?.status === 'madeUp')) },
    voluntaryDays: Object.fromEntries(VOLUNTARY_ITEMS.map((i) => [i, marks.filter((m) => m[i]).length])) as Record<VoluntaryItem, number>,
    totals: {
      pages: sum((d) => d.quran?.pages ?? 0), juz: sum((d) => d.quran?.juz ?? 0), minutes: sum((d) => d.quran?.minutes ?? 0), listenMinutes: sum((d) => d.quran?.listenMinutes ?? 0),
      istighfar: sum((d) => d.worship?.istighfar ?? 0), durood: sum((d) => d.worship?.durood ?? 0), duas: sum((d) => d.worship?.duaIds?.length ?? 0),
      taraweeh: sum((d) => d.salah?.taraweeh ?? 0), sadaqah: sum((d) => d.deeds.filter((x) => x.type === 'sadaqah').length), deeds: sum((d) => d.deeds.filter((x) => x.type !== 'sadaqah').length),
    },
    habits: all.habits.map((h) => ({ habit: h, days: days.filter((d) => habitDone(h, d.habitLog.find((l) => l.habitId === h.id))).length })),
    journalDays: all.journal.filter((j) => dates.includes(j.date)).length,
  }
}
