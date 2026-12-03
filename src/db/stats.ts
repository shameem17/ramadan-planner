import { PRAYERS, type DailyWorship, type FastingRecord, type Goal, type GoodDeed, type QuranLog, type SalahRecord } from './schema'

export interface Records { fasting: FastingRecord[]; salah: SalahRecord[]; quranLog: QuranLog[]; dailyWorship: DailyWorship[]; goodDeeds: GoodDeed[] }

export const prayedCount = (record: SalahRecord | undefined) => (record ? PRAYERS.filter((p) => record[p]).length : 0)

export function summarise(records: Records, dates: string[]) {
  const inRange = new Set(dates)
  const salah = new Map(records.salah.map((r) => [r.date, r]))
  const pages = new Map(records.quranLog.map((r) => [r.date, r.pages]))
  const days = dates.map((date) => ({ date, record: salah.get(date), prayed: prayedCount(salah.get(date)), pages: pages.get(date) ?? 0 }))
  let streak = 0
  // The last day may still be in progress, so it does not break the streak.
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i]!.prayed === 5) streak++
    else if (i < days.length - 1) break
  }
  return {
    days,
    fasted: records.fasting.filter((r) => inRange.has(r.date) && r.status !== 'notFasting').length,
    prayed: days.reduce((s, d) => s + d.prayed, 0),
    jamaah: days.reduce((s, d) => s + PRAYERS.filter((p) => d.record?.[p] === 'jamaah').length, 0),
    pages: days.reduce((s, d) => s + d.pages, 0),
    deeds: records.goodDeeds.filter((d) => inRange.has(d.date)).length,
    adhkar: records.dailyWorship.filter((r) => inRange.has(r.date) && (r.morning || r.evening)).length,
    streak,
  }
}

/** Automatic goals count all recorded days from the date range given. */
export function goalValue(goal: Goal, s: ReturnType<typeof summarise>): number {
  if (goal.metric === 'fasting') return s.fasted
  if (goal.metric === 'salah') return s.prayed
  if (goal.metric === 'pages') return s.pages
  if (goal.metric === 'deeds') return s.deeds
  return goal.manual
}
