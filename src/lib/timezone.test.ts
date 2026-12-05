import { describe, expect, it } from 'vitest'
import { toDateKey } from './date'
import { civilDate, formatOffset, isTimeZone, offsetMinutes } from './timezone'

describe('timezone', () => {
  const instant = new Date(Date.UTC(2026, 11, 31, 20))
  it('gives each place its own civil date', () => {
    expect(toDateKey(civilDate(instant, 'Asia/Dhaka'))).toBe('2027-01-01')
    expect(toDateKey(civilDate(instant, 'America/New_York'))).toBe('2026-12-31')
  })
  it('reports offsets with daylight saving and half hours', () => {
    expect(formatOffset(offsetMinutes(instant, 'Asia/Kolkata'))).toBe('UTC+05:30')
    expect(offsetMinutes(new Date(Date.UTC(2027, 6, 1)), 'Europe/London')).toBe(60)
    expect(formatOffset(offsetMinutes(instant, 'America/New_York'))).toBe('UTC−05:00')
  })
  it('rejects unknown zones', () => {
    expect(isTimeZone('Mars/Olympus')).toBe(false)
    expect(isTimeZone(undefined)).toBe(false)
  })
})
