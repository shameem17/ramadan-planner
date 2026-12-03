import { expect, it } from 'vitest'
import { nextTime, PLACES, prayerTimes, qiblaBearing, TIME_KEYS } from './prayer'

const dhaka = PLACES[0]!
const date = new Date(Date.UTC(2027, 1, 10, 6))

it('orders the day and puts Hanafi Asr later than Shafi', () => {
  const t = prayerTimes(date, dhaka, 'Karachi', 'hanafi')
  const values = TIME_KEYS.map((k) => t[k].getTime())
  expect(values).toEqual([...values].sort((a, b) => a - b))
  expect(t.asr > prayerTimes(date, dhaka, 'Karachi', 'shafi').asr).toBe(true)
  // Dhaka Maghrib on 10 Feb is a little before 12:00 UTC (18:00 local).
  expect(t.maghrib.getUTCHours()).toBe(11)
})
it('rolls over after Isha and points the qibla west', () => {
  const late = new Date(prayerTimes(date, dhaka, 'Karachi', 'hanafi').isha.getTime() + 60_000)
  expect(nextTime(late, dhaka, 'Karachi', 'hanafi').key).toBe('fajr')
  expect(Math.round(qiblaBearing(dhaka))).toBeGreaterThan(270)
})
