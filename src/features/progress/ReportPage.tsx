import { ArrowLeft, Printer } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, Loading, Note } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { fromDateKey, toDateKey } from '../../lib/date'
import { TIME_NAMES } from '../../services/prayer'
import { analyse, resolvePeriod, weeksOf } from './analytics'
import { Report } from './Report'
import { useDayLabels } from './useDayLabels'
import { usePeriodChoice } from './usePeriodChoice'
import { hasAnyRecord, useProgressData } from './useProgressData'

export default function ReportPage() {
  const { tx } = useI18n()
  const { kind, options, set, today, offset } = usePeriodChoice()
  const data = useProgressData()
  const [details, setDetails] = useState(false)
  const [name, setName] = useState('')
  const period = data && resolvePeriod(kind, today, offset, data.records)
  const ready = !!data && !!period?.dates.length && (hasAnyRecord(data.records) || !!data.khatam)
  return (
    <>
      <div className="print:hidden">
        <Link to={`/progress?period=${kind}`} className="-mt-2 mb-3 inline-flex min-h-11 items-center gap-2 text-gold-ink"><ArrowLeft aria-hidden size={18} />{tx('অগ্রগতি', 'Progress')}</Link>
        <PageHeader title={tx('PDF রিপোর্ট', 'PDF report')} sub={tx('রিপোর্টটি এই ডিভাইসেই তৈরি হয়; কোথাও পাঠানো হয় না।', 'The report is made on this device and sent nowhere.')} />
        <div className="mb-8 space-y-4">
          <Segmented legend={tx('সময়কাল', 'Period')} value={kind} onChange={(v) => set({ period: v })} options={options} />
          <label className="block max-w-sm">{tx('রিপোর্টে আপনার নাম (ঐচ্ছিক, সংরক্ষণ হয় না)', 'Your name on the report (optional, not saved)')}<input autoComplete="off" className="field mt-1" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-primary" checked={details} onChange={(e) => setDetails(e.target.checked)} />{tx('ভালো কাজের লেখা বিবরণও রাখুন', 'Include the text of good deeds')}</label>
          <Button variant="primary" disabled={!ready} onClick={() => window.print()}><Printer aria-hidden size={18} />{tx('PDF হিসেবে সংরক্ষণ', 'Save as PDF')}</Button>
          <Note>{tx('বোতাম চাপলে প্রিন্ট জানালা খুলবে। সেখানে গন্তব্য বা প্রিন্টার হিসেবে “Save as PDF” বেছে নিন। রিপোর্টে ব্যক্তিগত তথ্য থাকে, তাই কার সাথে ভাগ করছেন খেয়াল রাখুন। দিনলিপির লেখা রিপোর্টে রাখা হয় না।', 'The button opens the print dialog; choose “Save as PDF” as the destination. The report holds personal information, so take care who you share it with. Journal text is never included.')}</Note>
        </div>
      </div>
      {!data || !period ? <Loading /> : !ready ? <p className="text-muted">{tx('এই সময়কালে রিপোর্ট করার মতো কিছু নেই।', 'There is nothing to report for this period.')}</p> : (
        <Sheet data={data} period={period} today={toDateKey(today)} details={details} name={name.trim()} />
      )}
    </>
  )
}

function Sheet({ data, period, today, details, name }: { data: NonNullable<ReturnType<typeof useProgressData>>; period: ReturnType<typeof resolvePeriod>; today: string; details: boolean; name: string }): ReactNode {
  const { tx, num, date, t } = useI18n()
  const labels = useDayLabels(period)
  const a = analyse(data.records, data.goals, period.dates, today)
  const weeks = weeksOf(period).map((days, i) => ({ number: i + 1, days: days.filter((d) => period.dates.includes(d)) })).filter((w) => w.days.length).map((w) => ({ ...w, a: analyse(data.records, [], w.days, today) }))
  const long = (key: string) => date(fromDateKey(key)!, { day: 'numeric', month: 'long', year: 'numeric' })
  const title = period.year ? `${tx('রমজান রিপোর্ট', 'Ramadan report')} ${num(period.year)} ${tx('হিজরি', 'AH')}` : tx(`শেষ ${num(period.dates.length)} দিনের রিপোর্ট`, `Report for the last ${period.dates.length} days`)

  // Browsers suggest the document title as the PDF file name.
  useEffect(() => {
    const old = document.title
    const set = () => { document.title = `ramadan-report-${period.year ?? period.dates.at(-1)}` }
    const reset = () => { document.title = old }
    window.addEventListener('beforeprint', set)
    window.addEventListener('afterprint', reset)
    return () => {
      window.removeEventListener('beforeprint', set)
      window.removeEventListener('afterprint', reset)
    }
  }, [period.year, period.dates])

  return (
    <Report
      title={title} appName={t.appName} name={name}
      range={tx(`${long(period.dates[0]!)} – ${long(period.dates.at(-1)!)} (${num(period.dates.length)} দিন)`, `${long(period.dates[0]!)} – ${long(period.dates.at(-1)!)} (${period.dates.length} days)`)}
      generated={tx(`তৈরি: ${long(today)}`, `Made on ${long(today)}`)}
      analysis={a} weeks={weeks} khatam={data.khatam} labels={labels} details={details} prayerName={(p) => tx(...TIME_NAMES[p])}
    />
  )
}
