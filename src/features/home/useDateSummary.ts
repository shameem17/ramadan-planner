import { useI18n } from '../../i18n'
import { ramadanStatus, toHijri } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { usePreferences } from '../../stores/preferences'

export function useDateSummary() {
  const today = useToday()
  const offset = usePreferences((s) => s.hijriOffset)
  const { t, tx, num, date } = useI18n()
  const gregorian = date(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  try {
    const hijri = toHijri(today, offset)
    return {
      gregorian,
      hijriDay: hijri.day,
      hijri: `${num(hijri.day)} ${t.hijriMonths[hijri.month - 1]} ${num(hijri.year)} ${tx('হিজরি', 'AH')}`,
      status: ramadanStatus(today, offset),
    }
  } catch {
    return { gregorian, hijri: null }
  }
}
