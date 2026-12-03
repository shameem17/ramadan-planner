import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router'
import { Bar as BarShape, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, buttonClass, cx, EmptyState, Loading, Note, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { db, PRAYERS, type SalahState } from '../../db/schema'
import { summarise } from '../../db/stats'
import { useI18n } from '../../i18n'
import { addDays, ramadanDates, ramadanStatus, toDateKey, fromDateKey } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { TIME_NAMES } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { GoalList } from '../planner/GoalList'
import { STATE_NAMES } from '../tracker/PrayerRows'
import { sampleRecords } from './sample'

// Jamaah is solid, on-time is mid, qada is outlined: readable without colour.
const CELL: Record<SalahState | 'none', string> = { jamaah: 'bg-primary', onTime: 'bg-primary/55', qada: 'border-2 border-primary/70', none: 'bg-sunken' }

export default function ProgressPage() {
  const { tx, num, date: fmt } = useI18n()
  const today = useToday()
  const offset = usePreferences((s) => s.hijriOffset)
  const inRamadan = ramadanStatus(today, offset).inRamadan
  const [range, setRange] = useState<'7' | '30' | 'ramadan'>(inRamadan ? 'ramadan' : '30')
  const [sample, setSample] = useState(false)
  const records = useLiveQuery(async () => ({
    fasting: await db.fasting.toArray(), salah: await db.salah.toArray(), quranLog: await db.quranLog.toArray(),
    dailyWorship: await db.dailyWorship.toArray(), goodDeeds: await db.goodDeeds.toArray(),
  }), [])
  const todayKey = toDateKey(today)
  const dates = range === 'ramadan'
    ? ramadanDates(today, offset).map(toDateKey).filter((d) => d <= todayKey)
    : Array.from({ length: Number(range) }, (_, i) => toDateKey(addDays(today, i + 1 - Number(range))))
  const options = [{ value: '7' as const, label: tx('৭ দিন', '7 days') }, { value: '30' as const, label: tx('৩০ দিন', '30 days') }, ...(inRamadan ? [{ value: 'ramadan' as const, label: tx('এই রমজান', 'This Ramadan') }] : [])]
  const header = <PageHeader title={tx('অগ্রগতি', 'Progress')} sub={tx('নিজের সাথে নিজের হিসাব, শুধু আপনার জন্য', 'A private reflection, only for you')} actions={<Segmented legend={tx('সময়কাল', 'Period')} hideLegend value={range} onChange={setRange} options={options} />} />
  if (!records) return <>{header}<Loading /></>

  const empty = !records.salah.length && !records.fasting.length && !records.quranLog.length && !records.dailyWorship.length && !records.goodDeeds.length
  const s = summarise(sample ? sampleRecords(dates) : records, dates)
  const figures: Array<[string, string]> = [
    [tx('রোজা', 'Fasts'), `${num(s.fasted)} / ${num(dates.length)}`],
    [tx('নামাজ আদায়', 'Prayers'), `${num(Math.round((s.prayed / (dates.length * 5)) * 100))}%`],
    [tx('জামাতে', 'In jamaah'), num(s.jamaah)],
    [tx('কুরআনের পৃষ্ঠা', 'Quran pages'), num(s.pages)],
    [tx('ভালো কাজ', 'Good deeds'), num(s.deeds)],
    [tx('টানা পূর্ণ দিন', 'Full-day streak'), num(s.streak)],
  ]
  const short = (key: string) => fmt(fromDateKey(key)!, { day: 'numeric', month: 'short' })

  return (
    <>
      {header}
      {empty && !sample ? (
        <EmptyState title={tx('এখনো কোনো আমল লেখা হয়নি', 'Nothing recorded yet')} action={<><Link to="/tracker" className={buttonClass('primary')}>{tx('আজকের আমল লিখুন', 'Record today')}</Link><Button onClick={() => setSample(true)}>{tx('নমুনা দিয়ে দেখুন', 'Preview with sample data')}</Button></>}>
          {tx('কয়েকদিন আমল লিখলে এখানে আপনার ধারাবাহিকতা দেখতে পাবেন।', 'After a few days of tracking, your patterns appear here.')}
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {sample && (
            <Note><strong>{tx('নমুনা তথ্য।', 'Sample data.')}</strong> {tx('নিচের সংখ্যাগুলো কাল্পনিক, আপনার নয়, এবং সংরক্ষণ করা হয় না।', 'These figures are invented, not yours, and are not saved.')} <button type="button" className="min-h-11 font-semibold underline" onClick={() => setSample(false)}>{tx('নমুনা বন্ধ করুন', 'Close sample')}</button></Note>
          )}
          <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-3 lg:grid-cols-6">
            {figures.map(([label, value]) => (
              <div key={label} className="border-b border-line py-4"><dt className="text-sm text-muted">{label}</dt><dd className="font-display text-3xl">{value}</dd></div>
            ))}
          </dl>
          <Section title={tx('নামাজের নকশা', 'Prayer pattern')}>
            <div className="relative overflow-x-auto pb-2" tabIndex={0} role="region" aria-label={tx('দিনভিত্তিক নামাজের ছক', 'Prayer grid by day')}>
              <table className="border-separate border-spacing-1">
                <thead className="sr-only"><tr><th>{tx('ওয়াক্ত', 'Prayer')}</th>{s.days.map((d) => <th key={d.date}>{short(d.date)}</th>)}</tr></thead>
                <tbody>
                  {PRAYERS.map((p) => (
                    <tr key={p}>
                      <th scope="row" className="sticky left-0 bg-bg pr-2 text-left text-sm font-normal">{tx(...TIME_NAMES[p])}</th>
                      {s.days.map((d) => {
                        const state = d.record?.[p]
                        const label = `${short(d.date)}: ${state ? tx(...STATE_NAMES[state]) : tx('লেখা হয়নি', 'not recorded')}`
                        return <td key={d.date} title={label}><span className={cx('block size-5 rounded-sm', CELL[state ?? 'none'])} /><span className="sr-only">{label}</span></td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              {([...(['jamaah', 'onTime', 'qada'] as const).map((k) => [k, tx(...STATE_NAMES[k])]), ['none', tx('লেখা হয়নি', 'Not recorded')]] as Array<[keyof typeof CELL, string]>).map(([k, label]) => (
                <li key={k} className="flex items-center gap-2"><span aria-hidden className={cx('size-3.5 rounded-sm', CELL[k])} />{label}</li>
              ))}
            </ul>
          </Section>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <Section title={tx('দৈনিক কুরআন পাঠ (পৃষ্ঠা)', 'Quran pages per day')}>
              <div className="h-64" role="img" aria-label={tx(`মোট ${num(s.pages)} পৃষ্ঠা`, `${s.pages} pages in total`)}>
                <ResponsiveContainer>
                  <BarChart data={s.days} margin={{ top: 8, right: 0, bottom: 0, left: -20 }}>
                    <CartesianGrid vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="date" tickFormatter={short} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickLine={false} stroke="var(--edge)" minTickGap={24} />
                    <YAxis allowDecimals={false} tickFormatter={num} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'var(--sunken)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--edge)', borderRadius: 4 }} labelFormatter={(v) => short(String(v))} formatter={(v) => [num(Number(v)), tx('পৃষ্ঠা', 'Pages')]} />
                    <BarShape dataKey="pages" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Section>
            <Section title={tx('লক্ষ্য', 'Goals')}>
              {sample ? <p className="text-muted">{tx('নমুনা চলাকালে আপনার লক্ষ্য লুকানো থাকে।', 'Your goals are hidden during the preview.')}</p> : <GoalList dates={dates} />}
            </Section>
          </div>
        </div>
      )}
    </>
  )
}
