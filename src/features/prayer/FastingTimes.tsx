import { useI18n } from '../../i18n'
import { toDateKey } from '../../lib/date'
import { civilDate } from '../../lib/timezone'
import { nextOf, type Place } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { Countdown } from './Countdown'

/** The next end of suhoor (Fajr) and the next iftar (Maghrib), whichever day they fall on. */
export function FastingTimes({ place, now }: { place: Place; now: Date }) {
  const { tx, time, date } = useI18n()
  const { calcMethod, madhab, hijriOffset, prayerOffsets } = usePreferences()
  const today = civilDate(now, place.timeZone)
  const items = [
    { key: 'fajr', label: tx('সেহরি শেষ', 'Suhoor ends'), note: tx('ফজরের সময়', 'at Fajr') },
    { key: 'maghrib', label: tx('ইফতার', 'Iftar'), note: tx('মাগরিবের সময়', 'at Maghrib') },
  ] as const
  return (
    <section aria-label={tx('সেহরি ও ইফতার', 'Suhoor and iftar')} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map(({ key, label, note }) => {
        const next = nextOf([key], now, place, calcMethod, madhab, hijriOffset, prayerOffsets)
        const day = next && civilDate(next.at, place.timeZone)
        return (
          <div key={key} className="rounded-md border border-line bg-surface p-4">
            <h2 className="text-lg">{label}</h2>
            {next && day ? (
              <>
                <p className="font-display text-3xl">{time(next.at, place.timeZone)}</p>
                <p className="text-sm text-muted">{toDateKey(day) === toDateKey(today) ? tx('আজ', 'Today') : date(day, { weekday: 'long', day: 'numeric', month: 'long' })}, {note}</p>
                <p className="text-sm">{tx('বাকি', 'In')} <Countdown to={next.at} now={now} className="font-semibold" /></p>
              </>
            ) : <p className="text-muted">{tx('এই অবস্থানে এখন এই সময় হিসাব করা যায় না।', 'This time cannot be calculated here at present.')}</p>}
          </div>
        )
      })}
    </section>
  )
}
