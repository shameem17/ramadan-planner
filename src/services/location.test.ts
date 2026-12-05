import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isTimeZone } from '../lib/timezone'
import { searchCities, type City } from './cities'
import { locateDevice, parseStoredPlace, timeZoneAt, validCoordinates } from './location'

afterEach(() => vi.unstubAllGlobals())

const geolocation = (getCurrentPosition: Geolocation['getCurrentPosition']) => {
  vi.stubGlobal('window', { isSecureContext: true })
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition } })
}

describe('stored location', () => {
  it('accepts an old record without a timezone and drops a bad one', () => {
    expect(parseStoredPlace({ name: 'x', lat: 1, lng: 2 })).toEqual({ name: 'x', nameEn: 'x', lat: 1, lng: 2 })
    expect(parseStoredPlace({ name: 'x', lat: 1, lng: 2, timeZone: 'Nope/Where' })).not.toHaveProperty('timeZone')
    expect(parseStoredPlace({ name: 'x', lat: 91, lng: 2 })).toBeNull()
    expect(parseStoredPlace({ name: 'x', lat: '1', lng: 2 })).toBeNull()
    expect(parseStoredPlace(undefined)).toBeNull()
  })
  it('validates coordinates', () => {
    expect(validCoordinates(-90, 180)).toBe(true)
    expect(validCoordinates(Number.NaN, 0)).toBe(false)
  })
})

describe('device location', () => {
  it('takes the timezone from the coordinates, not the device', async () => {
    geolocation((ok) => ok({ coords: { latitude: 51.50735, longitude: -0.12776 } } as GeolocationPosition))
    expect(await locateDevice()).toEqual({ ok: true, place: { name: 'আমার অবস্থান', nameEn: 'My location', lat: 51.51, lng: -0.13, timeZone: 'Europe/London' } })
  })
  it.each([[1, 'denied'], [2, 'unavailable'], [3, 'timeout']] as const)('reports error code %i as %s', async (code, reason) => {
    geolocation((_ok, fail) => fail!({ code } as GeolocationPositionError))
    expect(await locateDevice()).toEqual({ ok: false, reason })
  })
  it('explains an insecure page', async () => {
    vi.stubGlobal('window', { isSecureContext: false })
    expect(await locateDevice()).toEqual({ ok: false, reason: 'insecure' })
  })
  it('looks up timezones offline', async () => {
    expect(await timeZoneAt(23.81, 90.41)).toBe('Asia/Dhaka')
  })
})

describe('bundled cities', () => {
  const rows = JSON.parse(readFileSync('public/content/cities.json', 'utf8')) as Array<[string, string, number, number, string]>
  const cities: City[] = rows.map(([name, country, lat, lng, timeZone]) => ({ name, nameEn: name, country, lat, lng, timeZone }))
  it('has valid coordinates and timezones throughout', () => {
    expect(cities.length).toBeGreaterThan(1000)
    expect(cities.filter((c) => !validCoordinates(c.lat, c.lng) || !isTimeZone(c.timeZone))).toEqual([])
  })
  it('searches without caring about case', () => {
    expect(searchCities(cities, 'dhak')[0]).toMatchObject({ country: 'BD', timeZone: 'Asia/Dhaka' })
    expect(searchCities(cities, 'TORONTO')[0]?.timeZone).toBe('America/Toronto')
    expect(searchCities(cities, 'a')).toEqual([])
  })
})
