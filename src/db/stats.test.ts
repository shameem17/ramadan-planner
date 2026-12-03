import { expect, it } from 'vitest'
import { summarise } from './stats'

it('summarises a range and ignores an unfinished last day in the streak', () => {
  const full = { fajr: 'onTime', dhuhr: 'onTime', asr: 'jamaah', maghrib: 'jamaah', isha: 'qada', updatedAt: 0 } as const
  const s = summarise(
    { fasting: [{ date: '2027-02-08', status: 'fasted', updatedAt: 0 }, { date: '2027-01-01', status: 'fasted', updatedAt: 0 }], salah: [{ date: '2027-02-08', ...full }, { date: '2027-02-09', ...full }], quranLog: [{ date: '2027-02-09', pages: 4, updatedAt: 0 }], dailyWorship: [], goodDeeds: [] },
    ['2027-02-08', '2027-02-09', '2027-02-10'],
  )
  expect(s).toMatchObject({ fasted: 1, prayed: 10, jamaah: 4, pages: 4, streak: 2 })
})
