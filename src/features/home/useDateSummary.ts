import { useI18n } from '../../i18n'
import { ramadanStatus, toHijri } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { usePreferences } from '../../stores/preferences'

export function useDateSummary() {
  const today = useToday()
  const offset = usePreferences((s) => s.hijriOffset)
  const { t, locale, num } = useI18n()
  const gregorian = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(today)
  try {
    const hijri = toHijri(today, offset)
    return {
      gregorian,
      hijriDay: hijri.day,
      hijri: `${num(hijri.day)} ${t.hijriMonths[hijri.month - 1]} ${num(hijri.year)} ${t.hijriSuffix}`,
      status: ramadanStatus(today, offset),
    }
  } catch {
    return { gregorian, hijri: null }
  }
}
