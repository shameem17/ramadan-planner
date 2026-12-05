import { deviceTimeZone, isTimeZone } from '../lib/timezone'
import { PLACES, type Place } from './prayer'

/** A saved location; `timeZone` is missing in records made before it was stored. */
export type StoredPlace = Omit<Place, 'timeZone'> & { timeZone?: string }

export const validCoordinates = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180

/** Stored data is untrusted: it may come from an edited backup. */
export function parseStoredPlace(value: unknown): StoredPlace | null {
  const p = value as Partial<Place> | null | undefined
  if (!p || typeof p.name !== 'string' || typeof p.lat !== 'number' || typeof p.lng !== 'number' || !validCoordinates(p.lat, p.lng)) return null
  return {
    name: p.name, nameEn: typeof p.nameEn === 'string' ? p.nameEn : p.name, lat: p.lat, lng: p.lng,
    ...(isTimeZone(p.timeZone) ? { timeZone: p.timeZone } : {}),
  }
}

/** Offline coordinate lookup, loaded only when needed. Approximate near borders. */
export async function timeZoneAt(lat: number, lng: number): Promise<string> {
  try {
    const { default: lookup } = await import('@photostructure/tz-lookup')
    const zone = lookup(lat, lng)
    if (isTimeZone(zone)) return zone
  } catch {
    // The chunk could not be loaded (offline); the device zone is the best remaining guess.
  }
  return deviceTimeZone()
}

/** Timezone for an older record: a listed city's own zone, otherwise unknown. */
export const presetTimeZone = (p: StoredPlace) => PLACES.find((c) => c.lat === p.lat && c.lng === p.lng)?.timeZone

export type LocationFailure = 'denied' | 'unavailable' | 'timeout' | 'unsupported' | 'insecure'
export type LocationResult = { ok: true; place: Place } | { ok: false; reason: LocationFailure }

export function locateDevice(): Promise<LocationResult> {
  if (!window.isSecureContext) return Promise.resolve({ ok: false, reason: 'insecure' })
  if (!navigator.geolocation) return Promise.resolve({ ok: false, reason: 'unsupported' })
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        // Rounded to about 1 km: enough for prayer times, and less precise at rest.
        const lat = +coords.latitude.toFixed(2)
        const lng = +coords.longitude.toFixed(2)
        void timeZoneAt(lat, lng).then((timeZone) => resolve({ ok: true, place: { name: 'আমার অবস্থান', nameEn: 'My location', lat, lng, timeZone } }))
      },
      (error) => resolve({ ok: false, reason: error.code === 1 ? 'denied' : error.code === 3 ? 'timeout' : 'unavailable' }),
      { timeout: 15_000, maximumAge: 300_000 },
    )
  })
}
