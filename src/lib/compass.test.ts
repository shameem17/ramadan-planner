import { describe, expect, it } from 'vitest'
import { angleDiff, isAligned, magneticHeading, normalizeDegrees, qiblaOnDevice, smoothAngle } from './compass'

describe('compass maths', () => {
  it('normalizes and compares angles across north', () => {
    expect(normalizeDegrees(-10)).toBe(350)
    expect(normalizeDegrees(370)).toBe(10)
    expect(angleDiff(350, 10)).toBe(-20)
    expect(angleDiff(10, 350)).toBe(20)
  })
  it('reads iOS and Android headings, and rejects readings without a north reference', () => {
    expect(magneticHeading({ alpha: 0, webkitCompassHeading: 90 })).toBe(90)
    expect(magneticHeading({ alpha: 90, absolute: true })).toBe(270)
    expect(magneticHeading({ alpha: 90, absolute: false })).toBeNull()
    expect(magneticHeading({ alpha: null, absolute: true })).toBeNull()
    expect(magneticHeading({ alpha: 90, absolute: true }, 90)).toBe(0)
  })
  it('smooths the short way round north', () => {
    expect(smoothAngle(null, 40)).toBe(40)
    expect(smoothAngle(350, 10, 0.5)).toBe(0)
  })
  it('places the qibla relative to the device, honouring declination', () => {
    expect(qiblaOnDevice(278, 0, 278)).toBe(0)
    expect(qiblaOnDevice(278, 0, 0)).toBe(278)
    // Magnetic north 13° west of true (declination −13): the qibla is 13° further clockwise.
    expect(qiblaOnDevice(58, -13, 0)).toBe(71)
    expect(isAligned(2)).toBe(true)
    expect(isAligned(358)).toBe(true)
    expect(isAligned(10)).toBe(false)
  })
})
