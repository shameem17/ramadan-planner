import { describe, expect, it } from 'vitest'
import { addDays, hijriCalendar, hijriMonthDays, ramadanStatus, toDateKey, toHijri } from './date'

describe('date keys', () => {
  it('uses the local civil date, also just after midnight', () => {
    expect(toDateKey(new Date(2027, 0, 5, 0, 5))).toBe('2027-01-05')
  })
  it('crosses month and year ends', () => {
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01')
  })
})

describe('hijri', () => {
  // Umm al-Qura: 1 Ramadan 1447 = 18 February 2026.
  const first = new Date(2026, 1, 18)
  it('converts a known date', () => {
    expect(toHijri(first)).toEqual({ year: 1447, month: 9, day: 1 })
  })
  it('applies the sighting offset', () => {
    expect(toHijri(first, -1).month).toBe(8)
    expect(toHijri(first, 1).day).toBe(2)
  })
  it('reports the Ramadan day and the countdown', () => {
    expect(ramadanStatus(first)).toEqual({ inRamadan: true, day: 1 })
    expect(ramadanStatus(new Date(2026, 1, 8))).toEqual({ inRamadan: false, daysUntil: 10 })
    expect(ramadanStatus(first, -1)).toEqual({ inRamadan: false, daysUntil: 1 })
  })
})

describe('hijri month', () => {
  it('uses Umm al-Qura here', () => {
    expect(hijriCalendar).toBe('islamic-umalqura')
  })
  it('lists a whole month, shifted by the adjustment', () => {
    const days = hijriMonthDays(new Date(2026, 1, 25))
    expect(toDateKey(days[0]!)).toBe('2026-02-18')
    expect([29, 30]).toContain(days.length)
    expect(toDateKey(hijriMonthDays(new Date(2026, 1, 25), -1)[0]!)).toBe('2026-02-19')
  })
})
