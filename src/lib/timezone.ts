/*
 * A prayer time is an instant. Which civil date it belongs to, and what the clock reads, depend on
 * the selected location's timezone, which need not be the device's.
 */
export function isTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

const formats = new Map<string, Intl.DateTimeFormat>()

/** Wall-clock fields of an instant in a timezone (the device's when omitted). */
export function wallClock(instant: Date, timeZone?: string) {
  const zone = timeZone ?? deviceTimeZone()
  let format = formats.get(zone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
    })
    formats.set(zone, format)
  }
  const parts = format.formatToParts(instant)
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { year: read('year'), month: read('month'), day: read('day'), hour: read('hour') % 24, minute: read('minute') }
}

/**
 * The calendar date at the location, held as a Date at device-local noon so that the date helpers,
 * Adhan (which reads local year/month/day) and date formatting all see that civil date.
 */
export function civilDate(instant: Date, timeZone: string): Date {
  const { year, month, day } = wallClock(instant, timeZone)
  return new Date(year, month - 1, day, 12)
}

/** UTC offset in minutes at the given instant, daylight saving included. */
export function offsetMinutes(instant: Date, timeZone: string): number {
  const w = wallClock(instant, timeZone)
  return Math.round((Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute) - instant.getTime()) / 60_000)
}

export function formatOffset(minutes: number): string {
  const abs = Math.abs(minutes)
  return `UTC${minutes < 0 ? '−' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`
}
