import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db } from '../../db/schema'
import { nextTime, PLACES, prayerTimes, type Place } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), interval)
    return () => window.clearInterval(timer)
  }, [interval])
  return now
}

const isPlace = (v: unknown): v is Place => {
  const p = v as Place | undefined
  return !!p && typeof p.name === 'string' && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180
}

export function usePlace(): Place {
  const stored = useLiveQuery(() => db.meta.get('location'), [])
  return isPlace(stored?.value) ? stored.value : PLACES[0]!
}

export function usePrayer() {
  const now = useNow()
  const place = usePlace()
  const { calcMethod, madhab } = usePreferences()
  return { now, place, today: prayerTimes(now, place, calcMethod, madhab), next: nextTime(now, place, calcMethod, madhab) }
}
