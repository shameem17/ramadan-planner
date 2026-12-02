import { describe, expect, it } from 'vitest'
import { moonPath } from './moon'

describe('moonPath', () => {
  it('is a waxing crescent early, gibbous near full, waning late', () => {
    expect(moonPath(3, 10).d).toContain('0 0 0 0 -10')
    expect(moonPath(3, 10).waning).toBe(false)
    expect(moonPath(11, 10).d).toContain('0 0 1 0 -10')
    expect(moonPath(26, 10).waning).toBe(true)
  })
})
