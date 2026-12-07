import { describe, expect, it } from 'vitest'
import { defaultPreferences, sanitizePreferences } from './preferences'

describe('sanitizePreferences', () => {
  it('defaults to Bengali', () => {
    expect(sanitizePreferences(undefined)).toEqual(defaultPreferences)
    expect(defaultPreferences.language).toBe('bn')
  })
  it('keeps valid values and drops invalid ones', () => {
    const result = sanitizePreferences({ theme: 'dark', language: 'xx', hijriOffset: 9, extra: 1 })
    expect(result).toEqual({ ...defaultPreferences, theme: 'dark' })
    expect(sanitizePreferences({ hijriOffset: -1 }).hijriOffset).toBe(-1)
  })
  it('accepts only whole-minute offsets within range, per time', () => {
    const { prayerOffsets } = sanitizePreferences({ prayerOffsets: { fajr: 5, dhuhr: 99, asr: 1.5, maghrib: '3', isha: -30, bogus: 1 } })
    expect(prayerOffsets).toEqual({ fajr: 5, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: -30 })
    expect(sanitizePreferences({ prayerOffsets: 'x' }).prayerOffsets).toEqual(defaultPreferences.prayerOffsets)
  })
  it('accepts only a whole-degree declination within ±40', () => {
    expect(sanitizePreferences({ declination: -13 }).declination).toBe(-13)
    expect(sanitizePreferences({ declination: 90 }).declination).toBe(0)
    expect(sanitizePreferences({ declination: 1.5 }).declination).toBe(0)
  })
})
