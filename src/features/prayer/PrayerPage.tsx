import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../../components/ui/PageHeader'
import { IconButton, Note } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { addDays, toDateKey } from '../../lib/date'
import { civilDate } from '../../lib/timezone'
import { prayerTimes, TIME_KEYS, TIME_NAMES } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { CalculationPanel } from './CalculationPanel'
import { Countdown } from './Countdown'
import { DayArc } from './DayArc'
import { FastingTimes } from './FastingTimes'
import { HijriCalendar } from './HijriCalendar'
import { LocationPanel } from './LocationPanel'
import { METHOD_NAMES } from './methodNames'
import { QiblaPanel } from './QiblaPanel'
import { usePrayer } from './usePrayer'

export function PrayerPage() {
  const { tx, date: fmt } = useI18n()
  const { now, place, isDefault, civil, today, next } = usePrayer()
  const { calcMethod, madhab, hijriOffset, prayerOffsets } = usePreferences()
  const [dayOffset, setDayOffset] = useState(0)
  const shown = addDays(civil, dayOffset)
  const times = dayOffset === 0 ? today : prayerTimes(shown, place, calcMethod, madhab, hijriOffset, prayerOffsets)
  const nextIsShown = next && toDateKey(civilDate(next.at, place.timeZone)) === toDateKey(shown)

  return (
    <>
      <PageHeader title={tx('নামাজের সময়', 'Prayer Times')}
        sub={`${tx(place.name, place.nameEn)} · ${METHOD_NAMES[calcMethod]} · ${madhab === 'hanafi' ? tx('হানাফি আসর', 'Hanafi Asr') : tx('শাফেয়ি আসর', 'Shafiʻi Asr')}`} />
      {isDefault && (
        <div className="mb-4">
          <Note>{tx('এখন ডিফল্ট হিসেবে ঢাকার সময় দেখানো হচ্ছে। নিজের এলাকার জন্য', 'Showing Dhaka by default. For your own area,')} <button type="button" className="min-h-11 text-gold-ink underline underline-offset-4" onClick={() => document.getElementById('city-search')?.focus()}>{tx('অবস্থান বাছুন', 'choose a location')}</button></Note>
        </div>
      )}
      <section className="night rounded-lg p-5 sm:p-8" aria-label={tx('দিনের সময়সূচি', 'Day timetable')}>
        {next && (
          <p className="mb-4">
            <span className="block text-night-muted">{tx('পরের নামাজ', 'Next prayer')}: {tx(...TIME_NAMES[next.key])}, {tx('বাকি', 'in')}</span>
            <Countdown to={next.at} now={now} className="font-display text-4xl text-gold" />
          </p>
        )}
        <div className="flex max-w-full flex-wrap items-center gap-1">
          <IconButton icon={ChevronLeft} label={tx('আগের দিন', 'Previous day')} className="!text-on-night hover:!bg-white/10" onClick={() => setDayOffset((d) => d - 1)} />
          <p className="min-w-0 flex-1 text-center sm:min-w-40 sm:flex-none">{fmt(shown, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <IconButton icon={ChevronRight} label={tx('পরের দিন', 'Next day')} className="!text-on-night hover:!bg-white/10" onClick={() => setDayOffset((d) => d + 1)} />
          {dayOffset !== 0 && <button type="button" className="min-h-11 px-2 text-gold underline" onClick={() => setDayOffset(0)}>{tx('আজ', 'Today')}</button>}
        </div>
        <DayArc times={times} now={now} timeZone={place.timeZone} next={nextIsShown ? next.key : undefined} />
        {TIME_KEYS.some((k) => Number.isNaN(times[k].getTime())) && (
          <p role="status" className="mt-3 text-sm">{tx('এই অক্ষাংশে আজ কিছু সময় জ্যোতির্বিদ্যা অনুযায়ী ঘটে না (— চিহ্ন)। স্থানীয় ইসলামিক কর্তৃপক্ষের নির্দেশনা অনুসরণ করুন।', 'At this latitude some times do not occur on this day (shown as —). Follow guidance from a local Islamic authority.')}</p>
        )}
      </section>
      <FastingTimes place={place} now={now} />

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <LocationPanel place={place} isDefault={isDefault} />
        <CalculationPanel place={place} date={shown} />
        <QiblaPanel place={place} />
      </div>
      <div className="mt-10"><HijriCalendar /></div>
    </>
  )
}
