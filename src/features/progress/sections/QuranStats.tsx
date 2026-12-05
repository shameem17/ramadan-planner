import { Link } from 'react-router'
import { Bar, buttonClass, Note, Section } from '../../../components/ui/primitives'
import { useI18n } from '../../../i18n'
import { fromDateKey } from '../../../lib/date'
import { khatamToday, TOTAL_PAGES, type Khatam } from '../../quran/logic'
import type { Analysis } from '../analytics'
import { DayBars, TotalArea } from '../charts'
import { Figures } from '../parts'
import type { DayLabels } from '../useDayLabels'

export function QuranSection({ analysis: a, labels }: { analysis: Analysis; labels: DayLabels }) {
  const { tx, num } = useI18n()
  const t = a.totals
  const q = a.quran
  const pages = { key: 'pages', label: tx('পৃষ্ঠা', 'Pages'), color: 'var(--series-1)', swatch: 'bg-(--series-1)' }
  return (
    <Section title={tx('কুরআন পাঠের হিসাব', 'Quran reading statistics')}>
      <Figures items={[
        { label: tx('পৃষ্ঠা', 'Pages'), value: num(t.pages), detail: q.averagePages ? tx(`পৃষ্ঠা লেখা দিনে গড়ে ${num(q.averagePages)}`, `${q.averagePages} per day with pages`) : undefined },
        { label: tx('পারা (আলাদা লেখা)', 'Juz (logged separately)'), value: num(t.juz) },
        { label: tx('পড়ার দিন', 'Reading days'), value: `${num(q.readingDays)}/${num(a.dayCount)}`, detail: tx(`${num(t.minutes)} মিনিট`, `${t.minutes} minutes`) },
        { label: tx('শোনার দিন', 'Listening days'), value: `${num(q.listeningDays)}/${num(a.dayCount)}`, detail: tx(`${num(t.listenMinutes)} মিনিট`, `${t.listenMinutes} minutes`) },
      ]} />
      {q.best && <p className="mt-3">{tx(`এক দিনে সবচেয়ে বেশি: ${num(q.best.pages)} পৃষ্ঠা, ${labels.long(q.best.date)}`, `Most in one day: ${q.best.pages} pages, ${labels.long(q.best.date)}`)}</p>}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <DayBars title={tx('প্রতিদিনের পৃষ্ঠা', 'Pages per day')} summary={tx(`মোট ${num(t.pages)} পৃষ্ঠা`, `${t.pages} pages in total`)} data={a.rows.map((r) => ({ x: r.date, pages: r.pages }))} series={[pages]} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} />
        <TotalArea title={tx('জমা হওয়া পৃষ্ঠা', 'Running total of pages')} summary={tx(`সময়ের শেষে ${num(t.pages)} পৃষ্ঠা`, `${t.pages} pages by the end of the period`)} data={q.cumulative.map((c) => ({ x: c.date, total: c.total }))} series={[{ ...pages, key: 'total' }]} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} />
      </div>
    </Section>
  )
}

export function KhatamSection({ plan, today }: { plan: Khatam | null; today: string }) {
  const { tx, num, date } = useI18n()
  const title = tx('খতমের অগ্রগতি', 'Khatam progress')
  if (!plan) {
    return (
      <Section title={title}>
        <p className="mb-3 text-muted">{tx('কোনো খতম পরিকল্পনা নেই।', 'No khatam plan yet.')}</p>
        <Link to="/quran/khatam" className={buttonClass()}>{tx('পরিকল্পনা করুন', 'Make a plan')}</Link>
      </Section>
    )
  }
  const s = khatamToday(plan, today)
  const day = (key: string) => date(fromDateKey(key)!, { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <Section title={title}>
      <p className="mb-2 font-display text-3xl">{num(plan.done)} / {num(TOTAL_PAGES)} {tx('পৃষ্ঠা', 'pages')}</p>
      <Bar value={plan.done / TOTAL_PAGES} label={title} />
      <div className="mt-4">
        <Figures items={[
          { label: tx('বাকি পৃষ্ঠা', 'Pages left'), value: num(TOTAL_PAGES - plan.done) },
          { label: tx('শুরু', 'Started'), value: <span className="text-lg">{day(plan.start)}</span> },
          { label: tx('লক্ষ্য শেষ দিন', 'Planned finish'), value: <span className="text-lg">{day(s.endDate)}</span> },
          s.complete || s.overdue ? { label: tx('অবস্থা', 'Status'), value: <span className="text-lg">{s.complete ? tx('সম্পন্ন', 'Complete') : tx('সময় পেরিয়েছে', 'Past planned date')}</span> } : { label: tx('আজকের অংশ', "Today's portion"), value: num(s.until - s.from), detail: s.behind ? tx(`সমান গতির চেয়ে ${num(s.behind)} পৃষ্ঠা পিছিয়ে`, `${s.behind} pages behind an even pace`) : tx('পৃষ্ঠা', 'pages') },
        ]} />
      </div>
      <div className="mt-3"><Note>{tx('খতমের পৃষ্ঠা আপনার চলমান পরিকল্পনা থেকে নেওয়া; উপরের সময়কাল বদলালে এটি বদলায় না, আর দিনলিপির পৃষ্ঠার সাথে যোগ হয় না।', 'Khatam pages come from your current plan. They do not change with the period above and are not added to the tracker pages.')}</Note></div>
    </Section>
  )
}
