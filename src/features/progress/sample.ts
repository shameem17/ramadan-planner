import { PRAYERS, type Prayer, type SalahState } from '../../db/schema'
import type { Records } from '../../db/stats'

/** Invented figures for previewing the charts. Generated in memory, never saved. */
export function sampleRecords(dates: string[]): Records {
  const records: Records = { fasting: [], salah: [], quranLog: [], dailyWorship: [], goodDeeds: [] }
  dates.forEach((date, i) => {
    const states: SalahState[] = ['jamaah', 'onTime', 'onTime', 'qada']
    const salah = Object.fromEntries(PRAYERS.flatMap((p, j): Array<[Prayer, SalahState]> => ((i * 7 + j * 3) % 11 === 0 ? [] : [[p, states[(i + j * 2) % 4]!]])))
    records.salah.push({ date, ...salah, updatedAt: 0 })
    if (i % 9 !== 4) records.fasting.push({ date, status: 'fasted', updatedAt: 0 })
    records.quranLog.push({ date, pages: [12, 18, 20, 8, 22, 16, 0, 20][i % 8]!, updatedAt: 0 })
    if (i % 3 !== 1) records.dailyWorship.push({ date, morning: true, updatedAt: 0 })
    if (i % 4 === 0) records.goodDeeds.push({ id: `s${i}`, date, text: 'নমুনা', updatedAt: 0 })
  })
  return records
}
