import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DayText } from '../../components/ui/DayText'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, cx, Loading, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { db } from '../../db/schema'
import { useAllRecords } from '../../db/useAllRecords'
import { useI18n } from '../../i18n'
import { addDays, ramadanSeason, toDateKey } from '../../lib/date'
import { useHijriToday } from '../prayer/useHijriToday'
import { useToday } from '../../lib/useToday'
import { prayerTimes } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { usePlace } from '../prayer/usePrayer'
import { countedRamadanDates } from '../progress/analytics'
import { CategoryProgress } from '../progress/CategoryProgress'
import { CategorySummary } from '../tracker/CategorySummary'
import { daySummary, recordsByDate } from '../tracker/logic'
import { GoalList } from './GoalList'
import { RamadanCalendar } from './RamadanCalendar'

export function PlannerPage() {
  const { tx, num, date: fmt, time, t } = useI18n()
  const today = useToday()
  // With the Maghrib option on, the evening already belongs to the next Islamic day.
  const islamicToday = useHijriToday().afterMaghrib ? addDays(today, 1) : today
  const { hijriOffset, calcMethod, madhab, prayerOffsets } = usePreferences()
  const place = usePlace()
  const [params, setParams] = useSearchParams()
  // Year and day live in the address, so a reload keeps the same selection.
  const back = params.get('y') === 'prev' ? 1 : 0
  const season = ramadanSeason(today, hijriOffset, back)
  const keys = season.days.map(toDateKey)
  const todayKey = toDateKey(today)
  const asked = Number(params.get('day'))
  const index = asked >= 1 && asked <= 30 ? Math.floor(asked) - 1 : Math.max(0, keys.indexOf(toDateKey(islamicToday)))
  const selected = season.days[index]!
  const key = keys[index]!
  const records = useAllRecords()
  const noted = useLiveQuery(async () => new Set((await db.plans.toArray()).map((p) => p.date)), [])
  const [other] = useState(() => ([0, 1] as const).map((b) => ramadanSeason(new Date(), hijriOffset, b).year))
  const times = prayerTimes(selected, place, calcMethod, madhab, hijriOffset, prayerOffsets)
  const at = records && recordsByDate(records)
  const choose = (next: { y?: 0 | 1; day?: number }) => {
    const y = next.y ?? back
    const day = next.day ?? (next.y === undefined ? index + 1 : undefined)
    setParams({ ...(y ? { y: 'prev' } : {}), ...(day ? { day: String(day) } : {}) }, { replace: true })
  }
  const monthDates = records ? countedRamadanDates(records, keys, season.length, todayKey) : []

  return (
    <>
      <PageHeader
        title={tx('রমজান পরিকল্পনা', 'Ramadan Planner')}
        sub={`${t.hijriMonths[8]} ${num(season.year)}: ${fmt(season.days[0]!)} – ${fmt(season.days[season.length - 1]!)} (${tx('আনুমানিক', 'estimated')})`}
        actions={<Segmented legend={tx('কোন রমজান', 'Which Ramadan')} hideLegend value={back} onChange={(y) => choose({ y })}
          options={([1, 0] as const).map((value) => ({ value, label: `${num(other[value]!)} ${tx('হিজরি', 'AH')}` }))} />}
      />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <RamadanCalendar season={season} selected={index} today={toDateKey(islamicToday)} noted={noted ?? new Set()} summaries={at && keys.map((k) => daySummary(at(k)))} onSelect={(i) => choose({ day: i + 1 })} />
        <div className="space-y-8">
          <Section title={`${tx('রমজান', 'Ramadan')} ${num(index + 1)}`} action={<span className="text-muted">{fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' })}</span>}>
            <Link to={`/tracker/${key}`} className={cx(buttonClass('primary'), 'mb-4 w-full')}>{key <= todayKey ? tx('এই দিনের আমল লিখুন', 'Record this day') : tx('এই দিনটি খুলুন', 'Open this day')}</Link>
            {at && <CategorySummary summary={daySummary(at(key))} />}
            <dl className="mt-4 flex flex-wrap gap-8">
              <div><dt className="text-sm text-muted">{tx('সেহরি শেষ', 'Suhoor ends')}</dt><dd className="font-display text-2xl">{time(times.fajr, place.timeZone)}</dd></div>
              <div><dt className="text-sm text-muted">{tx('ইফতার', 'Iftar')}</dt><dd className="font-display text-2xl">{time(times.maghrib, place.timeZone)}</dd></div>
            </dl>
            <p className="mb-4 text-sm text-muted">{tx(place.name, place.nameEn)}</p>
            <DayText key={key} table="plans" date={key} label={tx('এই দিনের নোট ও পরিকল্পনা', 'Note and plan for this day')} placeholder={tx('যেমন: আসরের পর সূরা আল-মুলক, পরিবারের সাথে ইফতার', 'e.g. Read Al-Mulk after Asr')} />
          </Section>
          <Section title={tx('রমজানের লক্ষ্য', 'Ramadan goals')}>
            <GoalList dates={keys} />
          </Section>
        </div>
      </div>
      <div className="mt-12">
        <h2 className="mb-3 text-2xl">{tx('মাসের অগ্রগতি', 'Monthly progress')}</h2>
        {records ? <CategoryProgress records={records} dates={monthDates} /> : <Loading />}
      </div>
    </>
  )
}
