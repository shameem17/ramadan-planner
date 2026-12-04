import { describe, expect, it } from 'vitest'
import { afterEnd, juzOf, juzSegments, khatamToday, newKhatam, pageOf, pagesThrough, pageStart, parseRef, readKhatam, setProgress, TOTAL_AYAHS } from './logic'

describe('juz and pages', () => {
  it('matches the standard juz starts', () => {
    const starts = Array.from({ length: 30 }, (_, i) => { const s = juzSegments(i + 1)[0]!; return `${s.surah}:${s.from}` })
    expect(starts.join(' ')).toBe('1:1 2:142 2:253 3:93 4:24 4:148 5:82 6:111 7:88 8:41 9:93 11:6 12:53 15:1 17:1 18:75 21:1 23:1 25:21 27:56 29:46 33:31 36:28 39:32 41:47 46:1 51:31 58:1 67:1 78:1')
  })
  it('covers every ayah exactly once', () => {
    const total = Array.from({ length: 30 }, (_, i) => juzSegments(i + 1)).flat().reduce((sum, s) => sum + s.to - s.from + 1, 0)
    expect(total).toBe(TOTAL_AYAHS)
    expect(TOTAL_AYAHS).toBe(6236)
    expect(juzOf({ surah: 2, ayah: 141 })).toBe(1)
    expect(juzOf({ surah: 2, ayah: 142 })).toBe(2)
  })
  it('maps pages', () => {
    expect(pageStart(1)).toEqual({ surah: 1, ayah: 1 })
    expect(pageStart(2)).toEqual({ surah: 2, ayah: 1 })
    expect(pageStart(604)).toEqual({ surah: 112, ayah: 1 })
    expect(pageOf({ surah: 114, ayah: 6 })).toBe(604)
    expect(pagesThrough({ surah: 1, ayah: 6 })).toBe(0)
    expect(pagesThrough({ surah: 1, ayah: 7 })).toBe(1)
    expect(pagesThrough({ surah: 114, ayah: 6 })).toBe(604)
  })
  it('rejects references that do not exist', () => {
    expect(parseRef('2:286')).toEqual({ surah: 2, ayah: 286 })
    for (const bad of ['2:287', '115:1', '0:1', '2', '2:0', '2:null']) expect(parseRef(bad)).toBeNull()
  })
})

describe('khatam', () => {
  it('keeps the target for the day fixed while progress is made', () => {
    let plan = newKhatam('2027-02-08', 30)
    expect(khatamToday(plan, '2027-02-08')).toMatchObject({ target: 21, until: 21, endDate: '2027-03-09', todayDone: false })
    plan = setProgress(plan, 10, '2027-02-08')
    expect(khatamToday(plan, '2027-02-08')).toMatchObject({ from: 0, until: 21 })
    plan = setProgress(plan, 21, '2027-02-08')
    expect(khatamToday(plan, '2027-02-08').todayDone).toBe(true)
    expect(khatamToday(plan, '2027-02-09')).toMatchObject({ from: 21, target: 21, behind: 0 })
  })
  it('spreads missed pages and survives the end date and corrections', () => {
    const plan = newKhatam('2027-02-08', 30)
    expect(khatamToday(plan, '2027-02-18')).toMatchObject({ daysLeft: 20, target: 31, behind: 201 })
    expect(khatamToday(plan, '2027-04-01')).toMatchObject({ overdue: true, target: 604 })
    expect(khatamToday(plan, '2027-02-01').notStarted).toBe(true)
    const lowered = setProgress(setProgress(plan, 50, '2027-02-08'), 5, '2027-02-09')
    expect(lowered).toMatchObject({ done: 5, day: { from: 5 } })
  })
  it('ignores malformed stored plans', () => {
    for (const bad of [null, {}, { start: 'x', days: 30, done: 0, day: { date: 'x', from: 0 } }, { ...newKhatam('2027-02-08', 30), done: 9999 }]) expect(readKhatam(bad)).toBeNull()
  })
})

describe('repeat', () => {
  it('plays each ayah the chosen number of times', () => {
    expect(afterEnd({ index: 0, plays: 1 }, 2, 3)).toEqual({ index: 0, plays: 2 })
    expect(afterEnd({ index: 0, plays: 2 }, 2, 3)).toEqual({ index: 1, plays: 1 })
    expect(afterEnd({ index: 2, plays: 1 }, 1, 3)).toBeNull()
    expect(afterEnd({ index: 2, plays: 40 }, 0, 3)).toEqual({ index: 2, plays: 41 })
  })
})
