import { describe, expect, it } from 'vitest'
import { toDateKey, toHijri } from '../lib/date'
import { civilDate, wallClock } from '../lib/timezone'
import { calculationParameters, kaabaDistanceKm, nextPrayer, NO_OFFSETS, PLACES, prayerTimes, qiblaBearing, TIME_KEYS, type Place } from './prayer'

const city = (name: string) => PLACES.find((p) => p.nameEn === name)!
const dhaka = city('Dhaka')
const date = new Date(2027, 1, 10, 12)
const hhmm = (d: Date, zone: string) => {
  const w = wallClock(d, zone)
  return w.hour * 60 + w.minute
}

describe('prayer times', () => {
  it('orders the day and puts Hanafi Asr later than Shafi', () => {
    const t = prayerTimes(date, dhaka, 'Karachi', 'hanafi')
    const values = TIME_KEYS.map((k) => t[k].getTime())
    expect(values).toEqual([...values].sort((a, b) => a - b))
    expect(t.asr > prayerTimes(date, dhaka, 'Karachi', 'shafi').asr).toBe(true)
    // Dhaka Maghrib on 10 Feb is a little before 12:00 UTC (18:00 local).
    expect(t.maghrib.getUTCHours()).toBe(11)
  })

  // Independent of the device timezone: the wall clock at each place must be plausible.
  it.each(['Dhaka', 'Makkah', 'Kuala Lumpur', 'London', 'New York'])('puts noon prayer near midday in %s', (name) => {
    const p = city(name)
    const t = prayerTimes(date, p, 'MuslimWorldLeague', 'shafi')
    expect(hhmm(t.dhuhr, p.timeZone)).toBeGreaterThan(11 * 60)
    expect(hhmm(t.dhuhr, p.timeZone)).toBeLessThan(13 * 60 + 45)
    expect(toDateKey(civilDate(t.dhuhr, p.timeZone))).toBe('2027-02-10')
  })

  it('keeps the requested civil date far east of UTC', () => {
    const kiritimati: Place = { name: 'k', nameEn: 'k', lat: 1.87, lng: -157.43, timeZone: 'Pacific/Kiritimati' }
    const t = prayerTimes(date, kiritimati, 'MuslimWorldLeague', 'shafi')
    expect(toDateKey(civilDate(t.dhuhr, kiritimati.timeZone))).toBe('2027-02-10')
  })

  it('follows daylight saving', () => {
    const london = city('London')
    const before = prayerTimes(new Date(2027, 2, 27, 12), london, 'MuslimWorldLeague', 'shafi').dhuhr
    const after = prayerTimes(new Date(2027, 2, 29, 12), london, 'MuslimWorldLeague', 'shafi').dhuhr
    expect(hhmm(after, london.timeZone) - hhmm(before, london.timeZone)).toBeGreaterThan(55)
  })

  it('lengthens Umm al-Qura Isha in Ramadan only', () => {
    const ramadan = new Date(2026, 1, 20, 12)
    const gap = (d: Date, offset = 0) => {
      const t = prayerTimes(d, city('Makkah'), 'UmmAlQura', 'shafi', offset)
      return Math.round((t.isha.getTime() - t.maghrib.getTime()) / 60_000)
    }
    expect(toHijri(ramadan).month).toBe(9)
    expect(gap(ramadan)).toBe(120)
    expect(gap(new Date(2026, 0, 20, 12))).toBe(90)
  })
})

describe('next prayer', () => {
  const next = (now: Date, p = dhaka) => nextPrayer(now, p, 'Karachi', 'hanafi')
  const today = prayerTimes(date, dhaka, 'Karachi', 'hanafi')
  const after = (d: Date) => new Date(d.getTime() + 60_000)

  it('skips sunrise', () => {
    expect(next(after(today.fajr))?.key).toBe('dhuhr')
  })
  it('rolls over to tomorrow after Isha', () => {
    const n = next(after(today.isha))!
    expect(n.key).toBe('fajr')
    expect(toDateKey(civilDate(n.at, dhaka.timeZone))).toBe('2027-02-11')
  })
  it('uses the location date when it differs from the UTC date', () => {
    // 20:00 UTC on 9 Feb is already 02:00 on 10 Feb in Dhaka.
    expect(next(new Date(Date.UTC(2027, 1, 9, 20)))?.at).toEqual(today.fajr)
  })
  it('does not invent times in the polar night', () => {
    const north: Place = { name: 'n', nameEn: 'n', lat: 78.22, lng: 15.65, timeZone: 'Arctic/Longyearbyen' }
    const t = prayerTimes(new Date(2026, 11, 21, 12), north, 'MuslimWorldLeague', 'shafi')
    expect(Number.isNaN(t.sunrise.getTime())).toBe(true)
    expect(nextPrayer(new Date(Date.UTC(2026, 11, 21, 12)), north, 'MuslimWorldLeague', 'shafi')?.at.getTime() ?? 0).not.toBeNaN()
  })
  it('applies the seventh-of-the-night rule only at high latitude', () => {
    expect(calculationParameters(date, city('London'), 'MuslimWorldLeague', 'shafi').highLatitudeRule).toBe('seventhofthenight')
    expect(calculationParameters(date, dhaka, 'Karachi', 'hanafi').highLatitudeRule).toBe('middleofthenight')
  })
})

describe('qibla', () => {
  it('matches known directions', () => {
    expect(Math.round(qiblaBearing(dhaka))).toBe(278)
    expect(Math.round(qiblaBearing(city('London')))).toBe(119)
    expect(Math.round(qiblaBearing(city('New York')))).toBe(58)
    expect(Math.round(kaabaDistanceKm(dhaka) / 100)).toBe(52)
  })
})

describe('personal minute offsets', () => {
  const base = prayerTimes(date, dhaka, 'Karachi', 'hanafi')
  it('moves only the chosen time, by exactly that many minutes', () => {
    const t = prayerTimes(date, dhaka, 'Karachi', 'hanafi', 0, { ...NO_OFFSETS, maghrib: 3, fajr: -2 })
    expect(t.maghrib.getTime() - base.maghrib.getTime()).toBe(3 * 60_000)
    expect(t.fajr.getTime() - base.fajr.getTime()).toBe(-2 * 60_000)
    expect(t.dhuhr.getTime()).toBe(base.dhuhr.getTime())
    expect(t.isha.getTime()).toBe(base.isha.getTime())
  })
  it('is reflected in the next prayer', () => {
    const justBefore = new Date(base.maghrib.getTime() - 60_000)
    expect(nextPrayer(justBefore, dhaka, 'Karachi', 'hanafi')?.key).toBe('maghrib')
    const later = nextPrayer(justBefore, dhaka, 'Karachi', 'hanafi', 0, { ...NO_OFFSETS, maghrib: 5 })
    expect(later?.key).toBe('maghrib')
    expect(later!.at.getTime() - base.maghrib.getTime()).toBe(5 * 60_000)
  })
  it('adds to the Umm al-Qura Ramadan extension instead of replacing it', () => {
    const ramadan = new Date(2027, 1, 12)
    const plain = calculationParameters(ramadan, dhaka, 'UmmAlQura', 'shafi').adjustments.isha
    expect(calculationParameters(ramadan, dhaka, 'UmmAlQura', 'shafi', 0, { ...NO_OFFSETS, isha: 4 }).adjustments.isha).toBe(plain + 4)
  })
})
