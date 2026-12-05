import type { ReactNode } from 'react'
import type { Prayer } from '../../db/schema'
import { useI18n } from '../../i18n'
import { TOTAL_PAGES, type Khatam } from '../quran/logic'
import { VOLUNTARY_ITEMS } from '../tracker/logic'
import type { Analysis } from './analytics'
import { FAST_LABELS, ITEM_NAMES, METRIC_NOTES, SALAH_LABELS } from './names'
import type { DayLabels } from './useDayLabels'

/* Plain tables and CSS bars: they print identically in every browser, unlike measured charts. */

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 print:mt-3 print:break-inside-avoid">
      <h2 className="mb-2 break-after-avoid border-b border-edge text-xl">{title}</h2>
      {children}
    </section>
  )
}

function Table({ head, rows }: { head: string[]; rows: Array<Array<ReactNode>> }) {
  const { tx } = useI18n()
  return (
    <div className="overflow-x-auto print:overflow-visible" tabIndex={0} role="region" aria-label={head.filter(Boolean).join(', ')}>
    <table className="w-full border-collapse text-left text-sm">
      <thead><tr>{head.map((h, i) => <th key={i} scope="col" className="border-b border-edge py-1 pr-2 align-bottom font-semibold">{h || <span className="sr-only">{tx('চিত্র', 'Bar')}</span>}</th>)}</tr></thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="break-inside-avoid">{row.map((c, j) => (j ? <td key={j} className="border-b border-line py-1 pr-2 print:py-0">{c}</td> : <th key={j} scope="row" className="border-b border-line py-1 pr-2 print:py-0 font-normal break-words">{c}</th>))}</tr>
        ))}
      </tbody>
    </table>
    </div>
  )
}

const Meter = ({ value, of }: { value: number; of: number }) => (
  <span aria-hidden className="block h-2 w-full min-w-12 overflow-hidden rounded-full bg-sunken"><span className="block h-full bg-primary" style={{ width: `${of ? Math.min(100, (value / of) * 100) : 0}%` }} /></span>
)

export function Report({ title, appName, name, range, generated, analysis: a, weeks, khatam, labels, details, prayerName }: {
  title: string; appName: string; name: string; range: string; generated: string; analysis: Analysis
  weeks: Array<{ number: number; days: string[]; a: Analysis }>; khatam: Khatam | null; labels: DayLabels; details: boolean; prayerName: (p: Prayer) => string
}) {
  const { tx, num } = useI18n()
  const t = a.totals
  const n = a.dayCount
  const of = (v: number, total = n) => `${num(v)}/${num(total)}`
  return (
    <article data-testid="report" aria-label={title} className="report rounded-md border border-line bg-surface p-4 sm:p-8 print:border-0 print:p-0">
      <header className="border-b-2 border-primary pb-3">
        <p className="text-sm text-muted">{appName}</p>
        <h1 className="text-3xl">{title}</h1>
        {name && <p className="font-semibold">{name}</p>}
        <p>{range}</p>
        <p className="text-sm text-muted">{generated}</p>
        <p className="mt-2 text-sm text-muted">{tx('এই রিপোর্টে শুধু এই ডিভাইসে লেখা তথ্য আছে। “লেখা হয়নি” মানে আমল ছুটেছে, তা নয়। কোনো মিলিত স্কোর বা মূল্যায়ন নেই।', 'Only records written on this device are used. “Not recorded” does not mean missed. There is no combined score or rating.')}</p>
      </header>

      <Part title={tx('রোজা', 'Fasting')}>
        <Table head={[tx(...FAST_LABELS.fasted), tx(...FAST_LABELS.notFasting), tx(...FAST_LABELS.madeUp), tx(...FAST_LABELS.none), tx('দীর্ঘতম টানা', 'Longest run')]}
          rows={[[of(a.fasting.fasted), num(a.fasting.notFasting), num(a.fasting.madeUp), num(a.fasting.unrecorded), num(a.fasting.longest)]]} />
      </Part>

      <Part title={tx('ফরজ নামাজ', 'Salah')}>
        <Table head={[tx('ওয়াক্ত', 'Prayer'), tx(...SALAH_LABELS.jamaah), tx(...SALAH_LABELS.onTime), tx(...SALAH_LABELS.qada), tx(...SALAH_LABELS.none)]}
          rows={[...a.salah.byPrayer.map((p) => [prayerName(p.prayer), num(p.jamaah), num(p.onTime), num(p.qada), num(p.none)]), [tx('মোট', 'Total'), num(a.salah.jamaah), num(a.salah.onTime), num(a.salah.qada), num(a.salah.none)]]} />
        <p className="mt-2 text-sm">{tx(`পাঁচ ওয়াক্তই লেখা দিন ${of(a.salah.completeDays)}; দীর্ঘতম টানা ধারা ${num(a.salah.longest)} দিন।`, `Days with all five recorded: ${of(a.salah.completeDays)}. Longest run: ${a.salah.longest} days.`)}</p>
      </Part>

      <Part title={tx('কুরআন ও খতম', 'Quran and khatam')}>
        <Table head={[tx('পৃষ্ঠা', 'Pages'), tx('পারা', 'Juz'), tx('পড়ার দিন', 'Reading days'), tx('পড়ার মিনিট', 'Reading min'), tx('শোনার দিন', 'Listening days'), tx('শোনার মিনিট', 'Listening min')]}
          rows={[[num(t.pages), num(t.juz), of(a.quran.readingDays), num(t.minutes), of(a.quran.listeningDays), num(t.listenMinutes)]]} />
        <p className="mt-2 text-sm">{khatam ? tx(`চলমান খতম পরিকল্পনা: ${num(khatam.done)}/${num(TOTAL_PAGES)} পৃষ্ঠা (রিপোর্ট তৈরির সময়)।`, `Current khatam plan: ${khatam.done}/${TOTAL_PAGES} pages (when the report was made).`) : tx('কোনো খতম পরিকল্পনা নেই।', 'No khatam plan.')}</p>
      </Part>

      <Part title={tx('সাপ্তাহিক অগ্রগতি', 'Week by week')}>
        <Table head={[tx('সপ্তাহ', 'Week'), labels.axis, tx('ওয়াক্ত', 'Prayers'), tx('রোজা', 'Fasts'), tx('পৃষ্ঠা', 'Pages'), tx('সদকা ও কাজ', 'Deeds')]}
          rows={weeks.map((w) => [num(w.number), `${labels.short(w.days[0]!)} – ${labels.short(w.days.at(-1)!)}`, of(w.a.salah.done, w.a.salah.total), of(w.a.fasting.fasted, w.days.length), num(w.a.totals.pages), num(w.a.totals.sadaqah + w.a.totals.deeds)])} />
      </Part>

      <Part title={tx('নফল ইবাদত', 'Voluntary worship')}>
        <Table head={[tx('আমল', 'Practice'), tx('দিন', 'Days'), '']}
          rows={[...VOLUNTARY_ITEMS.map((i) => ({ name: tx(...ITEM_NAMES[i]), days: a.voluntaryDays[i] })), ...a.habits.filter((h) => h.habit.area === 'worship').map((h) => ({ name: h.habit.title, days: h.days }))].map((r) => [r.name, of(r.days), <Meter value={r.days} of={n} />])} />
        <p className="mt-2 text-sm">{tx(`তারাবিহ ${num(t.taraweeh)} রাকাত, ইস্তিগফার ${num(t.istighfar)}, দরুদ ${num(t.durood)}, দোয়া ${num(t.duas)}।`, `Taraweeh ${t.taraweeh} rakʻahs, istighfar ${t.istighfar}, durood ${t.durood}, duas ${t.duas}.`)}</p>
      </Part>

      <Part title={tx('ব্যক্তিগত অভ্যাস', 'Personal habits')}>
        {a.habits.some((h) => h.habit.area !== 'worship') ? (
          <Table head={[tx('অভ্যাস', 'Habit'), tx('দিন', 'Days'), '']} rows={a.habits.filter((h) => h.habit.area !== 'worship').map((h) => [h.habit.title, of(h.days), <Meter value={h.days} of={n} />])} />
        ) : <p className="text-sm">{tx('কোনো অভ্যাস নেই।', 'No habits.')}</p>}
      </Part>

      <Part title={tx('সদকা ও ভালো কাজ', 'Good deeds')}>
        <p className="text-sm">{tx(`সদকা ${num(t.sadaqah)}, ভালো কাজ ${num(t.deeds)}, ${of(a.deedDays)} দিনে।`, `Sadaqah ${t.sadaqah}, good deeds ${t.deeds}, on ${of(a.deedDays)} days.`)}</p>
        {details && a.deedList.length > 0 && <div className="mt-2"><Table head={[labels.axis, tx('বিবরণ', 'Description')]} rows={a.deedList.map((d) => [labels.short(d.date), d.text])} /></div>}
      </Part>

      <Part title={tx('ব্যক্তিগত লক্ষ্য', 'Personal goals')}>
        {a.goals.items.length ? (
          <>
            <p className="mb-2 text-sm">{tx(`${num(a.goals.items.length)}টি লক্ষ্যের ${num(a.goals.reached)}টি পূরণ।`, `${a.goals.reached} of ${a.goals.items.length} goals reached.`)}</p>
            <Table head={[tx('লক্ষ্য', 'Goal'), tx('কী গোনা হয়', 'What is counted'), tx('অর্জন', 'Progress'), '']}
              rows={a.goals.items.map((i) => [i.goal.title, tx(...METRIC_NOTES[i.goal.metric]), of(i.value, i.goal.target), <Meter value={i.value} of={i.goal.target} />])} />
          </>
        ) : <p className="text-sm">{tx('কোনো লক্ষ্য নেই।', 'No goals.')}</p>}
      </Part>

      <p className="mt-6 text-sm text-muted print:mt-2">{tx(`ডায়েরি লেখা দিন: ${num(a.journalDays)} (লেখা রিপোর্টে নেই)।`, `Journal days: ${a.journalDays} (text not included).`)}</p>
    </article>
  )
}
