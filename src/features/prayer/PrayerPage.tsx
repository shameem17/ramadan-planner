import { ChevronLeft, ChevronRight, LocateFixed, Navigation } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, IconButton, Note, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { toast } from '../../components/ui/overlays'
import { setMeta } from '../../db/repo'
import { useI18n } from '../../i18n'
import { addDays, toDateKey } from '../../lib/date'
import { PLACES, prayerTimes, qiblaBearing, TIME_NAMES } from '../../services/prayer'
import { CALC_METHODS, usePreferences, type CalcMethod } from '../../stores/preferences'
import { Countdown } from './Countdown'
import { DayArc } from './DayArc'
import { usePrayer } from './usePrayer'

const METHOD_NAMES: Record<CalcMethod, string> = {
  Karachi: 'University of Islamic Sciences, Karachi', MuslimWorldLeague: 'Muslim World League', UmmAlQura: 'Umm al-Qura, Makkah',
  Egyptian: 'Egyptian General Authority', Dubai: 'Dubai', Singapore: 'Singapore', NorthAmerica: 'ISNA (North America)',
}

export function PrayerPage() {
  const { tx, num, time, date: fmt } = useI18n()
  const { now, place, today, next } = usePrayer()
  const { calcMethod, madhab, update } = usePreferences()
  const [dayOffset, setDayOffset] = useState(0)
  const [locating, setLocating] = useState(false)
  const shown = addDays(now, dayOffset)
  const times = dayOffset === 0 ? today : prayerTimes(shown, place, calcMethod, madhab)
  const bearing = qiblaBearing(place)
  const preset = PLACES.findIndex((p) => p.lat === place.lat && p.lng === place.lng)

  const locate = () => {
    if (!navigator.geolocation) return toast(tx('এই ডিভাইসে অবস্থান পাওয়া যায় না', 'Location is not available'))
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        // Rounded to about 1 km: enough for prayer times, and less precise at rest.
        void setMeta('location', { name: 'আমার অবস্থান', nameEn: 'My location', lat: +coords.latitude.toFixed(2), lng: +coords.longitude.toFixed(2) })
        toast(tx('অবস্থান সংরক্ষিত হয়েছে', 'Location saved'))
      },
      () => { setLocating(false); toast(tx('অবস্থান পাওয়া যায়নি। তালিকা থেকে শহর বাছুন।', 'Could not get location. Pick a city instead.')) },
      { timeout: 10_000 },
    )
  }

  return (
    <>
      <PageHeader title={tx('নামাজের সময়', 'Prayer Times')} sub={tx(place.name, place.nameEn)} />
      <section className="night rounded-lg p-5 sm:p-8" aria-label={tx('দিনের সময়সূচি', 'Day timetable')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
            <IconButton icon={ChevronLeft} label={tx('আগের দিন', 'Previous day')} className="!text-on-night hover:!bg-white/10" onClick={() => setDayOffset((d) => d - 1)} />
            <p className="min-w-0 flex-1 text-center sm:min-w-40">{fmt(shown, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <IconButton icon={ChevronRight} label={tx('পরের দিন', 'Next day')} className="!text-on-night hover:!bg-white/10" onClick={() => setDayOffset((d) => d + 1)} />
            {dayOffset !== 0 && <button type="button" className="min-h-11 px-2 text-gold underline" onClick={() => setDayOffset(0)}>{tx('আজ', 'Today')}</button>}
          </div>
          <p><span className="text-night-muted">{tx(...TIME_NAMES[next.key])} {tx('পর্যন্ত', 'in')} </span><Countdown to={next.at} now={now} className="font-display text-3xl text-gold" /></p>
        </div>
        <DayArc times={times} now={now} next={toDateKey(next.at) === toDateKey(shown) ? next.key : undefined} />
      </section>
      <p className="mt-3 text-sm text-muted">{tx(`সেহরি শেষ ${time(times.fajr)}, ইফতার ${time(times.maghrib)}। সময় এই ডিভাইসের টাইমজোনে দেখানো হয়। স্থানীয় মসজিদের সময়ের সাথে মিলিয়ে নিন।`, `Suhoor ends ${time(times.fajr)}, iftar ${time(times.maghrib)}. Shown in this device's time zone; confirm with your local mosque.`)}</p>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <Section title={tx('অবস্থান ও হিসাব পদ্ধতি', 'Location and method')}>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block font-semibold">{tx('শহর', 'City')}</span>
              <select className="field" value={preset} onChange={(e) => { const p = PLACES[Number(e.target.value)]; if (p) void setMeta('location', p) }}>
                {preset === -1 && <option value={-1}>{tx(place.name, place.nameEn)} ({place.lat}, {place.lng})</option>}
                {PLACES.map((p, i) => <option key={p.nameEn} value={i}>{tx(p.name, p.nameEn)}</option>)}
              </select>
            </label>
            <Button onClick={locate} disabled={locating}><LocateFixed aria-hidden size={18} />{locating ? tx('খোঁজা হচ্ছে…', 'Locating…') : tx('আমার অবস্থান ব্যবহার করুন', 'Use my location')}</Button>
            <label className="block">
              <span className="mb-1 block font-semibold">{tx('হিসাব পদ্ধতি', 'Calculation method')}</span>
              <select className="field" value={calcMethod} onChange={(e) => update({ calcMethod: e.target.value as CalcMethod })}>
                {CALC_METHODS.map((m) => <option key={m} value={m}>{METHOD_NAMES[m]}</option>)}
              </select>
            </label>
            <Segmented legend={tx('আসরের মাযহাব', 'Asr method')} value={madhab} onChange={(madhab) => update({ madhab })} options={[{ value: 'hanafi', label: tx('হানাফি', 'Hanafi') }, { value: 'shafi', label: tx('শাফেয়ি', 'Shafiʻi') }]} />
            <Note>{tx('অবস্থান শুধু এই ডিভাইসে থাকে। সময় গণনা হয় ডিভাইসেই, ইন্টারনেট লাগে না।', 'Your location stays on this device. Times are calculated offline.')}</Note>
          </div>
        </Section>
        <Section title={tx('কিবলার দিক', 'Qibla direction')}>
          <div className="flex flex-wrap items-center gap-6">
            <div aria-hidden className="relative grid size-40 place-items-center rounded-full border border-edge">
              <span className="absolute top-1 text-sm text-muted">{tx('উ', 'N')}</span>
              <span className="absolute bottom-1 text-sm text-muted">{tx('দ', 'S')}</span>
              <span className="absolute right-2 text-sm text-muted">{tx('পূ', 'E')}</span>
              <span className="absolute left-2 text-sm text-muted">{tx('প', 'W')}</span>
              {/* The icon points up-right by default, hence the 45° correction. */}
              <span style={{ transform: `rotate(${bearing}deg)` }}><Navigation size={56} strokeWidth={1.2} className="-rotate-45 fill-current text-gold-ink" /></span>
            </div>
            <p className="max-w-[28ch]">{tx(`উত্তর থেকে ঘড়ির কাঁটার দিকে ${num(Math.round(bearing))}°।`, `${Math.round(bearing)}° clockwise from true north.`)} <span className="block text-sm text-muted">{tx('এটি কম্পাস নয়; আসল উত্তর দিক মিলিয়ে নিন।', 'This is not a live compass; align with true north yourself.')}</span></p>
          </div>
        </Section>
      </div>
    </>
  )
}
