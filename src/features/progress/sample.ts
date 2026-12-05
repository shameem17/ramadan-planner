import { PRAYERS, type Prayer, type SalahState } from '../../db/schema'
import type { AllRecords } from '../tracker/logic'

/** Invented figures for previewing the charts. Generated in memory, never saved. */
export function sampleRecords(dates: string[]): AllRecords {
  const all: AllRecords = {
    fasting: [], salah: [], quranLog: [], dailyWorship: [], goodDeeds: [], habitLog: [], journal: [],
    habits: [{ id: 'sample-habit', title: 'নমুনা অভ্যাস', kind: 'check', area: 'personal', updatedAt: 0 }],
  }
  const states: SalahState[] = ['jamaah', 'onTime', 'onTime', 'qada']
  dates.forEach((date, i) => {
    const salah = Object.fromEntries(PRAYERS.flatMap((p, j): Array<[Prayer, SalahState]> => ((i * 7 + j * 3) % 11 === 0 ? [] : [[p, states[(i + j * 2) % 4]!]])))
    all.salah.push({ date, ...salah, taraweeh: i % 6 === 5 ? 0 : 8, tahajjud: i % 5 === 0, updatedAt: 0 })
    if (i % 9 !== 4) all.fasting.push({ date, status: 'fasted', updatedAt: 0 })
    all.quranLog.push({ date, pages: [12, 18, 20, 8, 22, 16, 0, 20][i % 8]!, minutes: 20, updatedAt: 0 })
    if (i % 3 !== 1) all.dailyWorship.push({ date, morning: true, istighfar: 100, updatedAt: 0 })
    if (i % 4 === 0) all.goodDeeds.push({ id: `s${i}`, date, text: 'নমুনা', type: i % 8 === 0 ? 'sadaqah' : 'deed', updatedAt: 0 })
    if (i % 3 !== 2) all.habitLog.push({ habitId: 'sample-habit', date, updatedAt: 0 })
  })
  return all
}
