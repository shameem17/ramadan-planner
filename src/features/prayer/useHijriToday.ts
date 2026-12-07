import { addDays, toHijri, type HijriDate } from '../../lib/date'
import { civilDate } from '../../lib/timezone'
import { prayerTimes } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { useNow, usePlace } from './usePrayer'

/**
 * Today's Hijri date at the selected location. `civil` is the civil date it was converted from:
 * the next day once Maghrib has passed, if the user chose that boundary.
 */
export function useHijriToday(): { civil: Date; offset: number; hijri: HijriDate | null; afterMaghrib: boolean } {
  const now = useNow(15_000)
  const place = usePlace()
  const { calcMethod, madhab, hijriOffset, hijriAtMaghrib, prayerOffsets } = usePreferences()
  const today = civilDate(now, place.timeZone)
  const afterMaghrib = hijriAtMaghrib && now >= prayerTimes(today, place, calcMethod, madhab, hijriOffset, prayerOffsets).maghrib
  const civil = afterMaghrib ? addDays(today, 1) : today
  try {
    return { civil, offset: hijriOffset, hijri: toHijri(civil, hijriOffset), afterMaghrib }
  } catch {
    return { civil, offset: hijriOffset, hijri: null, afterMaghrib }
  }
}
