import { describe, expect, it } from 'vitest'
import { addDays, ramadanStatus, toDateKey, toHijri } from './date'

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
