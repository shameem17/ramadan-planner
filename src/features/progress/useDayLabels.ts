import { useI18n } from '../../i18n'
import { fromDateKey } from '../../lib/date'
import type { Period } from './analytics'

/** Axis and table labels: Ramadan day number inside a Ramadan, otherwise the civil date. */
export function useDayLabels(period: Period) {
  const { tx, num, date } = useI18n()
  const ramadan = period.year !== undefined
  const civil = (key: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => date(fromDateKey(key)!, options)
  return {
    short: (key: string) => (ramadan ? num(period.calendar.indexOf(key) + 1) : civil(key)),
    long: (key: string) => (ramadan ? `${tx('রমজান', 'Ramadan')} ${num(period.calendar.indexOf(key) + 1)} (${civil(key)})` : civil(key, { weekday: 'short', day: 'numeric', month: 'short' })),
    axis: ramadan ? tx('রমজানের দিন', 'Ramadan day') : tx('তারিখ', 'Date'),
  }
}
export type DayLabels = ReturnType<typeof useDayLabels>
