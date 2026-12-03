import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router'
import { DayText } from '../../components/ui/DayText'
import { MoonPhase } from '../../components/ui/MoonPhase'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, cx, Section } from '../../components/ui/primitives'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'
import { ramadanDates, toDateKey, toHijri } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { prayerTimes } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { usePlace } from '../prayer/usePrayer'
import { GoalList } from './GoalList'

const TENTHS: Array<[string, string]> = [['রহমতের দশ দিন', 'First ten days'], ['মাগফিরাতের দশ দিন', 'Second ten days'], ['শেষ দশক', 'Last ten days']]

export function PlannerPage() {
  const { tx, num, date: fmt, time, t } = useI18n()
  const today = useToday()
  const { hijriOffset, calcMethod, madhab } = usePreferences()
  const place = usePlace()
  const days = ramadanDates(today, hijriOffset)
  const keys = days.map(toDateKey)
  const todayKey = toDateKey(today)
  const [picked, setPicked] = useState<number | null>(null)
  const index = Math.min(picked ?? Math.max(0, keys.indexOf(todayKey)), days.length - 1)
  const selected = days[index]!
  const key = keys[index]!
  const planned = useLiveQuery(async () => new Set((await db.plans.toArray()).map((p) => p.date)), [])
  const times = prayerTimes(selected, place, calcMethod, madhab)
  const year = toHijri(selected, hijriOffset).year

  return (
    <>
      <PageHeader title={tx('রমজান পরিকল্পনা', 'Ramadan Planner')} sub={`${t.hijriMonths[8]} ${num(year)}: ${fmt(days[0]!)} – ${fmt(days.at(-1)!)} (${tx('আনুমানিক', 'estimated')})`} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-6">
          {TENTHS.map((name, tenth) => {
            const slice = days.slice(tenth * 10, tenth * 10 + 10)
            return (
              <section key={tenth} aria-label={tx(...name)}>
                <h2 className="mb-2 text-lg">{tx(...name)}</h2>
                <div className="night grid grid-cols-5 gap-1 rounded-lg p-2 sm:grid-cols-10">
                  {slice.map((d, j) => {
                    const i = tenth * 10 + j
                    const odd = tenth === 2 && (i + 1) % 2 === 1
                    return (
                      <button
                        key={i} type="button" aria-pressed={i === index} onClick={() => setPicked(i)}
                        aria-label={`${tx('রমজান', 'Ramadan')} ${num(i + 1)}, ${fmt(d)}${planned?.has(keys[i]!) ? tx(', পরিকল্পনা আছে', ', has a plan') : ''}`}
                        className={cx('flex min-h-20 flex-col items-center justify-center rounded-md border transition-colors', i === index ? 'border-gold bg-white/15' : 'border-transparent hover:bg-white/10', keys[i] === todayKey && 'ring-1 ring-gold')}
                      >
                        <MoonPhase day={i + 1} className="size-6" />
                        <span className={cx('font-display text-lg', odd && 'text-gold')}>{num(i + 1)}</span>
                        <span aria-hidden className={cx('size-1.5 rounded-full', planned?.has(keys[i]!) ? 'bg-gold' : 'bg-transparent')} />
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
          <p className="text-sm text-muted">{tx('শেষ দশকের বিজোড় তারিখ সোনালি রঙে দেখানো। তারিখ চাঁদ দেখার উপর নির্ভরশীল; বিন্দু মানে ওই দিনে পরিকল্পনা লেখা আছে।', 'Odd nights of the last ten are in gold. Dates depend on moon sighting; a dot marks a day with a plan.')}</p>
        </div>

        <div className="space-y-8">
          <Section title={`${tx('রমজান', 'Ramadan')} ${num(index + 1)}`} action={<span className="text-muted">{fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' })}</span>}>
            <dl className="flex flex-wrap gap-8">
              <div><dt className="text-sm text-muted">{tx('সেহরি শেষ', 'Suhoor ends')}</dt><dd className="font-display text-2xl">{time(times.fajr)}</dd></div>
              <div><dt className="text-sm text-muted">{tx('ইফতার', 'Iftar')}</dt><dd className="font-display text-2xl">{time(times.maghrib)}</dd></div>
              </dl>
            <p className="mb-4 text-sm text-muted">{tx(place.name, place.nameEn)}</p>
            <DayText key={key} table="plans" date={key} label={tx('এই দিনের পরিকল্পনা', 'Plan for this day')} placeholder={tx('যেমন: আসরের পর সূরা আল-মুলক, পরিবারের সাথে ইফতার', 'e.g. Read Al-Mulk after Asr')} />
            {key <= todayKey && <Link to={`/tracker/${key}`} className={cx(buttonClass('outline'), 'mt-3')}>{tx('এই দিনের আমল লিখুন', 'Record this day')}</Link>}
          </Section>
          <Section title={tx('রমজানের লক্ষ্য', 'Ramadan goals')}>
            <GoalList dates={keys} />
          </Section>
        </div>
      </div>
    </>
  )
}
