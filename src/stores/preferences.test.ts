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
})
