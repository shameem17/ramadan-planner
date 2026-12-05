import { FileText } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, buttonClass, EmptyState, Loading, Note } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { fromDateKey, toDateKey } from '../../lib/date'
import { analyse, resolvePeriod, weeksOf, type Period } from './analytics'
import { sampleRecords } from './sample'
import { FastingSection, SalahSection } from './sections/Obligatory'
import { DailySection, MonthSection, WeeklySection } from './sections/Overview'
import { KhatamSection, QuranSection } from './sections/QuranStats'
import { DeedsSummary, GoalSection, HabitSection, VoluntarySection } from './sections/Voluntary'
import { useDayLabels } from './useDayLabels'
import { usePeriodChoice } from './usePeriodChoice'
import { hasAnyRecord, useProgressData } from './useProgressData'

const VIEWS = ['summary', 'obligatory', 'quran', 'voluntary'] as const
type View = (typeof VIEWS)[number]

export default function ProgressPage() {
  const { tx, num, date: fmt, t } = useI18n()
  const { kind, options, params, set, today, offset } = usePeriodChoice()
  const data = useProgressData()
  const [sample, setSample] = useState(false)
  const view: View = VIEWS.find((v) => v === params.get('view')) ?? 'summary'
  const header = (period?: Period) => (
    <>
      <PageHeader
        title={tx('অগ্রগতি', 'Progress')}
        sub={period?.year ? `${t.hijriMonths[8]} ${num(period.year)} ${tx('হিজরি', 'AH')}` : tx('নিজের সাথে নিজের হিসাব, শুধু আপনার জন্য', 'A private reflection, only for you')}
        actions={<Link to={`/progress/report?period=${kind}`} className={buttonClass()}><FileText aria-hidden size={18} />{tx('PDF রিপোর্ট', 'PDF report')}</Link>}
      />
      <div className="-mt-4 mb-6 flex flex-col gap-2">
        <Segmented legend={tx('সময়কাল', 'Period')} hideLegend value={kind} onChange={(v) => set({ period: v, day: '', week: '' })} options={options} />
        <Segmented legend={tx('বিভাগ', 'Section')} hideLegend value={view} onChange={(v) => set({ view: v })} options={[
          { value: 'summary', label: tx('সারাংশ', 'Summary') }, { value: 'obligatory', label: tx('রোজা ও নামাজ', 'Fasting and Salah') },
          { value: 'quran', label: tx('কুরআন', 'Quran') }, { value: 'voluntary', label: tx('নফল ও লক্ষ্য', 'Voluntary and goals') },
        ]} />
      </div>
    </>
  )
  if (!data) return <>{header()}<Loading /></>

  const todayKey = toDateKey(today)
  const empty = !hasAnyRecord(data.records) && !data.khatam
  // Sample figures are generated for the chosen days and live only in memory.
  const base = resolvePeriod(kind, today, offset, data.records)
  const records = sample ? sampleRecords(base.dates) : data.records
  const period = sample ? resolvePeriod(kind, today, offset, records) : base
  const goals = sample ? [] : data.goals

  if (empty && !sample) {
    return (
      <>
        {header(period)}
        <EmptyState title={tx('এখনো কোনো আমল লেখা হয়নি', 'Nothing recorded yet')} action={<><Link to="/tracker" className={buttonClass('primary')}>{tx('আজকের আমল লিখুন', 'Record today')}</Link><Button onClick={() => setSample(true)}>{tx('নমুনা দিয়ে দেখুন', 'Preview with sample data')}</Button></>}>
          {tx('কয়েকদিন আমল লিখলে এখানে আপনার ধারাবাহিকতা দেখতে পাবেন।', 'After a few days of tracking, your patterns appear here.')}
        </EmptyState>
      </>
    )
  }
  return (
    <>
      {header(period)}
      <div className="space-y-10">
        {sample && (
          <Note><strong>{tx('নমুনা তথ্য।', 'Sample data.')}</strong> {tx('নিচের সংখ্যাগুলো কাল্পনিক, আপনার নয়, এবং সংরক্ষণ করা হয় না।', 'These figures are invented, not yours, and are not saved.')} <button type="button" className="min-h-11 font-semibold underline" onClick={() => setSample(false)}>{tx('নমুনা বন্ধ করুন', 'Close sample')}</button></Note>
        )}
        {period.dates.length === 0 ? <p className="text-muted">{tx('এই সময়কাল এখনো শুরু হয়নি।', 'This period has not started yet.')}</p> : (
          <>
            <p className="text-sm text-muted">{tx(`${fmt(fromDateKey(period.dates[0]!)!)} থেকে ${fmt(fromDateKey(period.dates.at(-1)!)!)}, ${num(period.dates.length)} দিনের হিসাব। প্রতিটি বিভাগ আলাদা; কোনো মিলিত স্কোর নেই।`, `${period.dates.length} days counted, ${fmt(fromDateKey(period.dates[0]!)!)} to ${fmt(fromDateKey(period.dates.at(-1)!)!)}. Every category is separate; there is no combined score.`)}</p>
            <Body view={view} period={period} records={records} goals={goals} khatam={sample ? null : data.khatam} today={todayKey} sample={sample} day={params.get('day')} week={params.get('week')} set={set} />
          </>
        )}
      </div>
    </>
  )
}

type Data = NonNullable<ReturnType<typeof useProgressData>>

function Body({ view, period, records, goals, khatam, today, sample, day, week, set }: {
  view: View; period: Period; records: Data['records']; goals: Data['goals']; khatam: Data['khatam']; today: string; sample: boolean
  day: string | null; week: string | null; set: (patch: Record<string, string>) => void
}) {
  const labels = useDayLabels(period)
  const analysis = analyse(records, goals, period.dates, today)
  const selected = day && period.dates.includes(day) ? day : period.dates.at(-1)!
  const weeks = weeksOf(period)
  const holding = weeks.findIndex((w) => w.includes(selected))
  const asked = Number(week)
  const shownWeek = week && asked >= 1 && asked <= weeks.length ? Math.floor(asked) - 1 : holding
  const shared = { all: records, goals, period, labels, analysis, today }
  const pickDay = (d: string) => set({ day: d, week: '' })

  if (view === 'obligatory') return <><FastingSection analysis={analysis} labels={labels} /><SalahSection analysis={analysis} labels={labels} /></>
  if (view === 'quran') return <><QuranSection analysis={analysis} labels={labels} />{sample ? null : <KhatamSection plan={khatam} today={today} />}</>
  if (view === 'voluntary') {
    return (
      <>
        <VoluntarySection analysis={analysis} />
        <HabitSection analysis={analysis} labels={labels} readOnly={sample} />
        <DeedsSummary analysis={analysis} labels={labels} />
        <GoalSection analysis={analysis} dates={period.dates} sample={sample} />
      </>
    )
  }
  return (
    <>
      <DailySection {...shared} date={selected} onDate={pickDay} readOnly={sample} />
      <WeeklySection {...shared} week={shownWeek} onWeek={(i) => set({ week: String(i + 1) })} />
      <MonthSection {...shared} onDate={pickDay} />
    </>
  )
}
