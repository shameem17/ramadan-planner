import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { setMeta } from '../../db/repo'
import { db } from '../../db/schema'
import { civilDate, deviceTimeZone } from '../../lib/timezone'
import { parseStoredPlace, presetTimeZone, timeZoneAt } from '../../services/location'
import { nextPrayer, PLACES, prayerTimes, type Place } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = window.setInterval(tick, interval)
    // Background tabs throttle timers; catch up as soon as the app is visible again.
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [interval])
  return now
}

/** The chosen location; `isDefault` means the user has not chosen one yet. */
export function usePlaceState(): { place: Place; isDefault: boolean } {
  // `null` tells "nothing saved" apart from "still reading".
  const stored = useLiveQuery(async () => (await db.meta.get('location')) ?? null, [])
  const saved = parseStoredPlace(stored?.value)
  const known = saved && (saved.timeZone ?? presetTimeZone(saved))

  // Locations saved by an earlier version have no timezone: derive it from the coordinates once.
  useEffect(() => {
    if (saved && !saved.timeZone) void timeZoneAt(saved.lat, saved.lng).then((timeZone) => setMeta('location', { ...saved, timeZone }))
  }, [stored?.updatedAt]) // eslint-disable-line

  if (!saved) return { place: PLACES[0]!, isDefault: stored !== undefined }
  return { place: { ...saved, timeZone: known || deviceTimeZone() }, isDefault: false }
}

export const usePlace = () => usePlaceState().place

export const saveLocation = (place: Place) => setMeta('location', place)

export function usePrayer() {
  const now = useNow()
  const { place, isDefault } = usePlaceState()
  const { calcMethod, madhab, hijriOffset, prayerOffsets } = usePreferences()
  const civil = civilDate(now, place.timeZone)
  return {
    now,
    place,
    isDefault,
    civil,
    today: prayerTimes(civil, place, calcMethod, madhab, hijriOffset, prayerOffsets),
    next: nextPrayer(now, place, calcMethod, madhab, hijriOffset, prayerOffsets),
  }
}
