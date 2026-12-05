import { describe, expect, it } from 'vitest'
import { PRAYERS, type Goal, type SalahRecord, type SalahState } from '../../db/schema'
import type { AllRecords } from '../tracker/logic'
import { analyse, currentRun, longestRun, resolvePeriod, weeksOf } from './analytics'
import { sampleRecords } from './sample'

const empty = (): AllRecords => ({ fasting: [], salah: [], quranLog: [], dailyWorship: [], goodDeeds: [], habits: [], habitLog: [], journal: [] })
const salah = (date: string, states: Array<SalahState | undefined>, extra: Partial<SalahRecord> = {}): SalahRecord => ({
  date, ...Object.fromEntries(PRAYERS.flatMap((p, i) => (states[i] ? [[p, states[i]]] : []))), ...extra, updatedAt: 0,
})
const goal = (metric: Goal['metric'], target: number, manual = 0): Goal => ({ id: metric, title: metric, metric, target, manual, updatedAt: 0 })

/* Five days, written out by hand so every expectation below can be checked by eye. */
const D = ['2026-02-18', '2026-02-19', '2026-02-20', '2026-02-21', '2026-02-22']
const [d1, d2, d3, d4, d5] = D as [string, string, string, string, string]
const J = 'jamaah', O = 'onTime', Q = 'qada'

function dataset(): AllRecords {
  const t = 0
  return {
    salah: [
      salah(d1, [J, J, O, J, O], { taraweeh: 20, tahajjud: true }),
      salah(d2, [O, O, O, J, J], { taraweeh: 8 }),
      salah(d3, [Q, O, undefined, J]),
      salah(d4, [J, J, J, J, J], { taraweeh: 0 }),
      salah(d5, [O]),
      salah('2026-02-01', [J, J, J, J, J]), // outside the period
    ],
    fasting: [
      { date: d1, status: 'fasted', updatedAt: t }, { date: d2, status: 'fasted', updatedAt: t },
      { date: d3, status: 'notFasting', updatedAt: t }, { date: d4, status: 'madeUp', updatedAt: t },
      { date: '2026-02-01', status: 'fasted', updatedAt: t },
    ],
    quranLog: [
      { date: d1, pages: 10, juz: 0.5, minutes: 30, updatedAt: t }, { date: d2, pages: 0, listenMinutes: 15, updatedAt: t },
      { date: d3, pages: 2.5, updatedAt: t }, { date: d4, pages: 20, juz: 1, updatedAt: t }, { date: '2026-02-01', pages: 99, updatedAt: t },
    ],
    dailyWorship: [
      { date: d1, morning: true, evening: true, istighfar: 100, durood: 10, duaIds: ['a', 'b'], updatedAt: t },
      { date: d4, morning: true, istighfar: 50, updatedAt: t },
    ],
    goodDeeds: [
      { id: '1', date: d1, text: 'x', type: 'sadaqah', updatedAt: t }, { id: '2', date: d1, text: 'y', type: 'deed', updatedAt: t },
      { id: '3', date: d4, text: 'z', updatedAt: t }, // old record without a type
      { id: '4', date: '2026-02-01', text: 'w', type: 'sadaqah', updatedAt: t },
    ],
    habits: [
      { id: 'walk', title: 'Walk', kind: 'check', area: 'personal', updatedAt: t },
      { id: 'water', title: 'Water', kind: 'count', target: 8, area: 'personal', updatedAt: t },
      { id: 'ishraq', title: 'Ishraq', kind: 'check', area: 'worship', updatedAt: t },
    ],
    habitLog: [
      { habitId: 'walk', date: d1, updatedAt: t }, { habitId: 'walk', date: d2, updatedAt: t },
      { habitId: 'water', date: d1, value: 8, updatedAt: t }, { habitId: 'water', date: d2, value: 7, updatedAt: t },
      { habitId: 'ishraq', date: d4, updatedAt: t },
    ],
    journal: [{ date: d2, text: 'n', updatedAt: t }, { date: '2026-02-01', text: 'n', updatedAt: t }],
  }
}
const goals = [goal('fasting', 3), goal('salah', 30), goal('pages', 32.5), goal('deeds', 5), goal('manual', 4, 4)]

describe('hand-checked sample dataset', () => {
  const a = analyse(dataset(), goals, D, d5)

  it('counts salah by state, by prayer and by day', () => {
    expect(a.salah).toMatchObject({ total: 25, done: 19, jamaah: 11, onTime: 7, qada: 1, none: 6, completeDays: 3, longest: 2 })
    expect(a.salah.byPrayer[0]).toEqual({ prayer: 'fajr', jamaah: 2, onTime: 2, qada: 1, none: 0 })
    expect(a.salah.byPrayer[2]).toEqual({ prayer: 'asr', jamaah: 1, onTime: 2, qada: 0, none: 2 })
    // d5 is today and unfinished, so the run ending yesterday still stands.
    expect(a.salah.current).toBe(1)
  })
  it('breaks the current run once the last day is over, and omits it for a past period', () => {
    expect(analyse(dataset(), [], D, '2026-03-30').salah.current).toBeNull()
  })
  it('keeps fasted, made up, not fasting and unrecorded apart', () => {
    expect(a.fasting).toEqual({ fasted: 2, notFasting: 1, madeUp: 1, unrecorded: 1, longest: 2 })
  })
  it('totals Quran reading without converting between units', () => {
    expect(a.totals).toMatchObject({ pages: 32.5, juz: 1.5, minutes: 30, listenMinutes: 15 })
    expect(a.quran).toMatchObject({ readingDays: 3, listeningDays: 1, averagePages: 10.83, best: { date: d4, pages: 20 } })
    expect(a.quran.cumulative.map((c) => c.total)).toEqual([10, 10, 12.5, 32.5, 32.5])
  })
  it('summarises voluntary worship, deeds, habits and journal', () => {
    expect(a.voluntaryDays).toEqual({ taraweeh: 2, tahajjud: 1, quranRead: 3, quranListen: 1, morning: 2, evening: 1, istighfar: 2, durood: 1, dua: 1, deeds: 2 })
    expect(a.totals).toMatchObject({ taraweeh: 28, istighfar: 150, durood: 10, duas: 2, sadaqah: 1, deeds: 2 })
    expect(a.deedList.map((d) => d.id)).toEqual(['1', '2', '3'])
    expect(a.deedDays).toBe(2)
    expect(a.habits.map((h) => [h.habit.id, h.days])).toEqual([['walk', 2], ['water', 1], ['ishraq', 1]])
    expect(a.journalDays).toBe(1)
  })
  it('measures each goal on its own, using only the period', () => {
    expect(a.goals.items.map((i) => [i.goal.metric, i.value, i.reached])).toEqual([
      ['fasting', 3, true], // fasted + made up, as on the Planner
      ['salah', 19, false], ['pages', 32.5, true], ['deeds', 3, false], ['manual', 4, true],
    ])
    expect(a.goals.reached).toBe(3)
  })
  it('exposes no combined score', () => {
    expect(Object.keys(a).filter((k) => /score|overall|rating|percent/i.test(k))).toEqual([])
  })
})

describe('edge cases', () => {
  it('handles no records', () => {
    const a = analyse(empty(), [], D, d5)
    expect(a.salah).toMatchObject({ done: 0, none: 25, longest: 0, current: 0 })
    expect(a.fasting.unrecorded).toBe(5)
    expect(a.quran).toMatchObject({ averagePages: 0, best: null })
  })
  it('handles no days', () => {
    expect(analyse(empty(), [], [], d1).salah).toMatchObject({ total: 0, done: 0, current: null })
  })
  it('does not accumulate floating point error', () => {
    const all = empty()
    all.quranLog = D.map((date) => ({ date, pages: 0.1, updatedAt: 0 }))
    expect(analyse(all, [], D, d5).quran.cumulative.map((c) => c.total)).toEqual([0.1, 0.2, 0.3, 0.4, 0.5])
  })
  it('counts runs', () => {
    expect(longestRun([true, true, false, true, true, true, false])).toBe(3)
    expect(currentRun([true, false, true, true], false)).toBe(2)
    expect(currentRun([true, true, false], true)).toBe(2)
    expect(currentRun([true, true, false], false)).toBe(0)
  })
})

describe('periods', () => {
  // Umm al-Qura: Ramadan 1447 is 2026-02-18..03-19 (30 days); Ramadan 1448 starts 2027-02-08 and has 29.
  const now = new Date(2026, 11, 5, 12)
  it('covers last Ramadan completely, in weeks from day 1', () => {
    const p = resolvePeriod('previous', now, 0, empty())
    expect([p.year, p.dates.length, p.dates[0], p.dates.at(-1)]).toEqual([1447, 30, '2026-02-18', '2026-03-19'])
    expect(weeksOf(p).map((w) => w.length)).toEqual([7, 7, 7, 7, 2])
  })
  it('counts only elapsed days of a running Ramadan', () => {
    const p = resolvePeriod('ramadan', new Date(2027, 1, 12, 12), 0, empty())
    expect([p.dates.length, p.calendar.length]).toEqual([5, 29])
  })
  it('counts the moon-dependent 30th day only if something was recorded', () => {
    const later = new Date(2027, 3, 1, 12)
    expect(resolvePeriod('previous', later, 0, empty()).dates).toHaveLength(29)
    const all = empty()
    all.fasting = [{ date: '2027-03-09', status: 'fasted', updatedAt: 0 }]
    const p = resolvePeriod('previous', later, 0, all)
    expect([p.dates.length, p.calendar.length, p.dates.at(-1)]).toEqual([30, 30, '2027-03-09'])
  })
  it('follows the Hijri adjustment', () => {
    expect(resolvePeriod('previous', now, -1, empty()).dates[0]).toBe('2026-02-19')
  })
  it('ends a rolling window and its last week on today', () => {
    const p = resolvePeriod('30', now, 0, empty())
    expect([p.dates.length, p.dates.at(-1)]).toEqual([30, '2026-12-05'])
    expect(weeksOf(p).map((w) => w.length)).toEqual([2, 7, 7, 7, 7])
  })
})

describe('generated 30-day dataset against an independent count', () => {
  const dates = resolvePeriod('previous', new Date(2026, 11, 5, 12), 0, empty()).dates
  const all = sampleRecords(dates)
  const a = analyse(all, [], dates, '2026-12-05')
  it('agrees with direct counts over the raw rows', () => {
    const states = all.salah.flatMap((r) => PRAYERS.map((p) => r[p])).filter(Boolean)
    expect(a.salah.done).toBe(states.length)
    expect(a.salah.jamaah).toBe(states.filter((s) => s === 'jamaah').length)
    expect(a.salah.done + a.salah.none).toBe(150)
    expect(a.fasting.fasted).toBe(all.fasting.length)
    expect(a.totals.pages).toBe(all.quranLog.reduce((s, r) => s + r.pages, 0))
    expect(a.totals.sadaqah + a.totals.deeds).toBe(all.goodDeeds.length)
    expect(a.habits[0]?.days).toBe(all.habitLog.length)
    expect(a.rows.reduce((s, r) => s + r.jamaah + r.onTime + r.qada, 0)).toBe(a.salah.done)
  })
  it('splits into weeks that add back to the whole', () => {
    const weeks = weeksOf({ kind: 'previous', calendar: dates, dates }).map((w) => analyse(all, [], w, '2026-12-05'))
    expect(weeks.reduce((s, w) => s + w.salah.done, 0)).toBe(a.salah.done)
    expect(weeks.reduce((s, w) => s + w.totals.pages, 0)).toBe(a.totals.pages)
    expect(weeks.reduce((s, w) => s + w.fasting.fasted, 0)).toBe(a.fasting.fasted)
  })
})
