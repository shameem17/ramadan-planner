import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClass, cx, IconButton, Section } from '../../../components/ui/primitives'
import { PRAYERS, type Goal } from '../../../db/schema'
import { useI18n } from '../../../i18n'
import { TIME_NAMES } from '../../../services/prayer'
import { daySummary, recordsByDate, type AllRecords } from '../../tracker/logic'
import { analyse, weeksOf, type Analysis, type Period } from '../analytics'
import { DayBars, SALAH_SERIES } from '../charts'
import { FAST_LABELS, SALAH_LABELS } from '../names'
import { Figures, Legend } from '../parts'
import type { DayLabels } from '../useDayLabels'

interface Props { all: AllRecords; goals: Goal[]; period: Period; labels: DayLabels; analysis: Analysis; today: string }

function Pager({ label, index, count, onChange, names }: { label: string; index: number; count: number; onChange: (i: number) => void; names: [string, string] }) {
  return (
    <div className="flex items-center gap-1">
      <IconButton icon={ChevronLeft} label={names[0]} disabled={index <= 0} onClick={() => onChange(index - 1)} />
      <span aria-live="polite" className="min-w-0 text-sm text-muted">{label}</span>
      <IconButton icon={ChevronRight} label={names[1]} disabled={index >= count - 1} onClick={() => onChange(index + 1)} />
    </div>
  )
}

export function DailySection({ all, period, labels, analysis, today, date, onDate, readOnly }: Props & { date: string; onDate: (d: string) => void; readOnly: boolean }) {
  const { tx, num } = useI18n()
  const index = period.dates.indexOf(date)
  const row = analysis.rows[index]!
  const s = daySummary(recordsByDate(all)(date))
  const quran = [row.pages && `${num(row.pages)} ${tx('পৃষ্ঠা', 'pages')}`, row.juz && `${num(row.juz)} ${tx('পারা', 'juz')}`, row.minutes && `${num(row.minutes)} ${tx('মিনিট পাঠ', 'min reading')}`, row.listenMinutes && `${num(row.listenMinutes)} ${tx('মিনিট শোনা', 'min listening')}`].filter(Boolean).join(', ')
  return (
    <Section title={tx('দিনের সারাংশ', 'Daily summary')} action={<Pager label={labels.long(date)} index={index} count={period.dates.length} onChange={(i) => onDate(period.dates[i]!)} names={[tx('আগের দিন', 'Previous day'), tx('পরের দিন', 'Next day')]} />}>
      {date === today && <p className="mb-2 text-sm text-muted">{tx('আজকের দিন এখনো চলছে।', 'Today is still in progress.')}</p>}
      <ul aria-label={tx('পাঁচ ওয়াক্ত', 'Five prayers')} className="mb-4 grid grid-cols-5 gap-1 text-center">
        {PRAYERS.map((p) => {
          const state = row.salah?.[p]
          return (
            <li key={p} className={cx('rounded-md border px-1 py-2', state ? 'border-primary bg-surface' : 'border-dashed border-edge')}>
              <span className="block text-sm font-semibold">{tx(...TIME_NAMES[p])}</span>
              <span className="block text-xs text-muted">{tx(...SALAH_LABELS[state ?? 'none'])}</span>
            </li>
          )
        })}
      </ul>
      <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        {([
          [tx('রোজা', 'Fasting'), tx(...FAST_LABELS[row.fasting ?? 'none'])],
          [tx('কুরআন', 'Quran'), quran || tx('লেখা হয়নি', 'Not recorded')],
          [tx('নফল ইবাদত', 'Voluntary worship'), tx(`${num(s.voluntary.done)}টি লেখা হয়েছে`, `${s.voluntary.done} recorded`)],
          [tx('ব্যক্তিগত অভ্যাস', 'Personal habits'), s.habits.total ? `${num(s.habits.done)}/${num(s.habits.total)}` : tx('কোনো অভ্যাস নেই', 'None set up')],
          [tx('সদকা ও ভালো কাজ', 'Sadaqah and deeds'), num(row.sadaqah + row.deeds)],
        ]).map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-2"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>)}
      </dl>
      {!readOnly && <Link to={`/tracker/${date}`} className={cx(buttonClass(), 'mt-3')}>{tx('এই দিনটি খুলুন', 'Open this day')}</Link>}
    </Section>
  )
}

export function WeeklySection({ all, goals, period, labels, today, week, onWeek }: Omit<Props, 'analysis'> & { week: number; onWeek: (i: number) => void }) {
  const { tx, num } = useI18n()
  const weeks = weeksOf(period)
  const days = weeks[week]!
  const counted = days.filter((d) => period.dates.includes(d))
  const a = analyse(all, goals, counted, today)
  const rows = new Map(a.rows.map((r) => [r.date, r]))
  const data = days.map((x) => ({ x, jamaah: rows.get(x)?.jamaah ?? 0, onTime: rows.get(x)?.onTime ?? 0, qada: rows.get(x)?.qada ?? 0, pages: rows.get(x)?.pages ?? 0 }))
  const range = `${labels.short(days[0]!)} – ${labels.short(days[days.length - 1]!)}`
  const n = num(counted.length)
  return (
    <Section title={tx('সাপ্তাহিক অগ্রগতি', 'Weekly progress')} action={<Pager label={`${tx('সপ্তাহ', 'Week')} ${num(week + 1)}/${num(weeks.length)}: ${range}`} index={week} count={weeks.length} onChange={onWeek} names={[tx('আগের সপ্তাহ', 'Previous week'), tx('পরের সপ্তাহ', 'Next week')]} />}>
      {counted.length === 0 ? <p className="text-muted">{tx('এই সপ্তাহ এখনো শুরু হয়নি।', 'This week has not started yet.')}</p> : (
        <>
          <Figures items={[
            { label: tx('ওয়াক্ত লেখা', 'Prayers recorded'), value: `${num(a.salah.done)}/${num(a.salah.total)}` },
            { label: tx('রোজা রেখেছি', 'Days fasted'), value: `${num(a.fasting.fasted)}/${n}` },
            { label: tx('কুরআনের পৃষ্ঠা', 'Quran pages'), value: num(a.totals.pages) },
            { label: tx('সদকা ও ভালো কাজ', 'Sadaqah and deeds'), value: num(a.totals.sadaqah + a.totals.deeds) },
          ]} />
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <DayBars title={tx('প্রতিদিনের নামাজ', 'Prayers each day')} summary={tx(`${n} দিনে ${num(a.salah.done)} ওয়াক্ত লেখা হয়েছে`, `${a.salah.done} prayers recorded over ${n} days`)}
              data={data} series={SALAH_SERIES.map((s) => ({ ...s, label: tx(...SALAH_LABELS[s.key]) }))} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} yMax={5} />
            <DayBars title={tx('প্রতিদিনের কুরআন (পৃষ্ঠা)', 'Quran pages each day')} summary={tx(`এই সপ্তাহে ${num(a.totals.pages)} পৃষ্ঠা`, `${a.totals.pages} pages this week`)}
              data={data} series={[{ key: 'pages', label: tx('পৃষ্ঠা', 'Pages'), color: 'var(--series-1)', swatch: 'bg-(--series-1)' }]} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} />
          </div>
        </>
      )}
    </Section>
  )
}

/** The whole period, one row of days per category. Rows are never added together. */
export function MonthSection({ period, labels, analysis, onDate }: Props & { onDate: (d: string) => void }) {
  const { tx, num } = useI18n()
  const rows = new Map(analysis.rows.map((r) => [r.date, r]))
  const shade = (value: number, max: number) => (value <= 0 ? 'bg-sunken' : value >= max ? 'bg-primary text-on-primary' : value >= max / 2 ? 'bg-primary/40' : 'bg-primary/15')
  const voluntaryOn = (d: string) => { const r = rows.get(d); return r ? [r.taraweeh, r.tahajjud, r.pages || r.juz || r.minutes, r.listenMinutes, r.sadaqah + r.deeds].filter(Boolean).length : 0 }
  const maxPages = Math.max(1, ...analysis.rows.map((r) => r.pages))
  const lines = [
    { name: tx('ফরজ নামাজ (০–৫ ওয়াক্ত)', 'Salah (0–5 prayers)'), at: (d: string) => { const r = rows.get(d); const n = r ? 5 - r.none : 0; return { value: n, max: 5, text: num(n) } } },
    { name: tx('রোজা', 'Fasting'), at: (d: string) => { const f = rows.get(d)?.fasting; return { value: f === 'fasted' || f === 'madeUp' ? 1 : 0, max: 1, text: tx(...FAST_LABELS[f ?? 'none']) } } },
    { name: tx('কুরআন (পৃষ্ঠা)', 'Quran (pages)'), at: (d: string) => { const p = rows.get(d)?.pages ?? 0; return { value: p, max: maxPages, text: num(p) } } },
    { name: tx('তারাবিহ, তাহাজ্জুদ, তিলাওয়াত, সদকা', 'Taraweeh, tahajjud, recitation, sadaqah'), at: (d: string) => { const n = voluntaryOn(d); return { value: n, max: 5, text: tx(`${num(n)} ধরন`, `${n} kinds`) } } },
  ]
  return (
    <Section title={period.year ? tx('রমজান মাসের চিত্র', 'Monthly Ramadan overview') : tx('পুরো সময়ের চিত্র', 'Period overview')}>
      <p className="mb-3 text-sm text-muted">{tx('প্রতিটি ঘর একটি দিন। গাঢ় মানে বেশি লেখা হয়েছে; ফাঁকা মানে লেখা হয়নি বা শূন্য। ঘর চাপলে উপরে সেই দিনের সারাংশ আসে।', 'Each square is a day. Darker means more was recorded; empty means nothing or zero. Select a square to see that day above.')}</p>
      <div className="space-y-4">
        {lines.map((line) => (
          <div key={line.name}>
            <h3 className="mb-1 text-base">{line.name}</h3>
            <div className="grid grid-cols-10 gap-1 sm:grid-cols-[repeat(15,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))]">
              {period.calendar.map((d) => {
                const counted = rows.has(d)
                const v = line.at(d)
                return (
                  <button key={d} type="button" disabled={!counted} onClick={() => onDate(d)} aria-label={`${line.name}, ${labels.long(d)}: ${counted ? v.text : tx('এখনো আসেনি', 'not yet')}`} title={`${labels.long(d)}: ${counted ? v.text : '—'}`}
                    className={cx('grid h-8 min-w-0 place-items-center rounded-sm text-xs disabled:cursor-default', counted ? shade(v.value, v.max) : 'border border-dashed border-line text-muted')}>
                    {period.year ? <span aria-hidden>{labels.short(d)}</span> : null}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3">
        <Legend marks={[
          { key: '0', label: tx('নেই / শূন্য', 'None / zero'), className: 'bg-sunken' }, { key: '1', label: tx('কিছু', 'Some'), className: 'bg-primary/15' },
          { key: '2', label: tx('অর্ধেক বা বেশি', 'Half or more'), className: 'bg-primary/40' }, { key: '3', label: tx('সর্বোচ্চ', 'Full / highest'), className: 'bg-primary' },
        ]} />
      </div>
    </Section>
  )
}

