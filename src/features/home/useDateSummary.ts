import { useI18n } from '../../i18n'
import { ramadanStatus } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { useHijriToday } from '../prayer/useHijriToday'

export function useDateSummary() {
  // The Gregorian line is the device's day, which is also the day records are saved under.
  const today = useToday()
  const { civil, offset, hijri } = useHijriToday()
  const { t, tx, num, date } = useI18n()
  const gregorian = date(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  if (!hijri) return { gregorian, hijri: null }
  return {
    gregorian,
    hijriDay: hijri.day,
    hijri: `${num(hijri.day)} ${t.hijriMonths[hijri.month - 1]} ${num(hijri.year)} ${tx('হিজরি', 'AH')}`,
    status: ramadanStatus(civil, offset),
  }
}
