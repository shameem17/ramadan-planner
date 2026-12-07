/** Pure helpers for the live qibla compass. All angles are degrees clockwise. */

export const normalizeDegrees = (n: number) => ((n % 360) + 360) % 360
/** Smallest signed difference a − b, in −180..180. */
export const angleDiff = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180

/** The parts of a DeviceOrientationEvent we use. iOS adds `webkitCompassHeading`. */
export interface OrientationReading { alpha: number | null; absolute?: boolean; webkitCompassHeading?: number | null }

/**
 * Magnetic heading of the top of the device, or null when the reading has no north reference.
 * A relative `alpha` (zero where the page opened) says nothing about north, so it is rejected.
 * `screenAngle` corrects for a rotated screen. Assumes the device is held roughly flat.
 */
export function magneticHeading(e: OrientationReading, screenAngle = 0): number | null {
  if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) return normalizeDegrees(e.webkitCompassHeading + screenAngle)
  if (e.absolute && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) return normalizeDegrees(360 - e.alpha + screenAngle)
  return null
}

/** Moves `previous` towards `next` by `weight`, taking the short way round 0°/360°. */
export const smoothAngle = (previous: number | null, next: number, weight = 0.25) =>
  previous === null ? next : normalizeDegrees(previous + angleDiff(next, previous) * weight)

/**
 * Where the qibla lies relative to the top of the device. The qibla bearing is from true north,
 * the sensor from magnetic north, so the local declination (east positive) bridges them.
 */
export const qiblaOnDevice = (trueBearing: number, declination: number, heading: number) =>
  normalizeDegrees(trueBearing - declination - heading)

export const ALIGNED_WITHIN = 4
export const isAligned = (relative: number) => Math.abs(angleDiff(relative, 0)) <= ALIGNED_WITHIN
