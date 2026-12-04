import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog, toast } from '../../components/ui/overlays'
import { PageHeader } from '../../components/ui/PageHeader'
import { Bar, Button, buttonClass, Loading, Note, Section } from '../../components/ui/primitives'
import { setMeta } from '../../db/repo'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'
import { fromDateKey, toDateKey } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { surahs } from '../../services/surahs'
import { juzOf, khatamToday, MAX_KHATAM_DAYS, newKhatam, pageStart, TOTAL_PAGES, type Khatam } from './logic'
import { saveKhatamProgress, useKhatam } from './useQuranData'

export function KhatamPage() {
  const { tx } = useI18n()
  const plan = useKhatam()
  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/quran" className="-mt-2 mb-3 inline-flex min-h-11 items-center gap-2 text-gold-ink"><ArrowLeft aria-hidden size={18} />{tx('কুরআন', 'Quran')}</Link>
      <PageHeader title={tx('খতম পরিকল্পনা', 'Khatam planner')} sub={tx('মাদানি মুসহাফের ৬০৪ পৃষ্ঠা ভাগ করে', 'Based on the 604-page Madani mushaf')} />
      {plan === undefined ? <Loading /> : plan ? <Progress plan={plan} /> : <Setup />}
    </div>
  )
}

function Setup() {
  const { tx, num } = useI18n()
  const [days, setDays] = useState('30')
  const [start, setStart] = useState(() => toDateKey(new Date()))
  const n = Number(days)
  const valid = Number.isInteger(n) && n >= 1 && n <= MAX_KHATAM_DAYS && !!fromDateKey(start)
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (valid) void setMeta('khatam', newKhatam(start, n)) }}>
      <div className="flex flex-wrap gap-2" role="group" aria-label={tx('দ্রুত বাছাই', 'Presets')}>
        {[10, 15, 29, 30, 60].map((d) => <Button key={d} aria-pressed={n === d} variant={n === d ? 'primary' : 'outline'} onClick={() => setDays(String(d))}>{num(d)} {tx('দিন', 'days')}</Button>)}
      </div>
      <label className="block">{tx('কত দিনে খতম করবেন', 'Finish in how many days')}<input type="number" inputMode="numeric" min={1} max={MAX_KHATAM_DAYS} className="field mt-1" value={days} onChange={(e) => setDays(e.target.value)} /></label>
      <label className="block">{tx('শুরুর তারিখ', 'Start date')}<input type="date" className="field mt-1" value={start} onChange={(e) => setStart(e.target.value)} /></label>
      {valid ? <p>{tx(`দিনে প্রায় ${num(Math.ceil(TOTAL_PAGES / n))} পৃষ্ঠা`, `About ${Math.ceil(TOTAL_PAGES / n)} pages a day`)}</p> : <p role="alert" className="text-danger">{tx(`১ থেকে ${num(MAX_KHATAM_DAYS)} দিন এবং একটি তারিখ দিন।`, `Enter 1 to ${MAX_KHATAM_DAYS} days and a date.`)}</p>}
      <button type="submit" className={buttonClass('primary')} disabled={!valid}>{tx('পরিকল্পনা শুরু করুন', 'Start plan')}</button>
    </form>
  )
}

function Progress({ plan }: { plan: Khatam }) {
  const { tx, num, date } = useI18n()
  const today = toDateKey(useToday())
  const s = khatamToday(plan, today)
  const [typed, setTyped] = useState('')
  const [removing, setRemoving] = useState(false)
  const page = Number(typed)
  const pageValid = typed !== '' && Number.isInteger(page) && page >= 0 && page <= TOTAL_PAGES
  const next = pageStart(Math.min(TOTAL_PAGES, plan.done + 1))
  const surah = surahs[next.surah - 1]!
  const save = (done: number) => saveKhatamProgress(done).then(() => { setTyped(''); toast(tx('অগ্রগতি সংরক্ষিত', 'Progress saved')) })

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 font-display text-3xl">{num(plan.done)} / {num(TOTAL_PAGES)} {tx('পৃষ্ঠা', 'pages')}</p>
        <Bar value={plan.done / TOTAL_PAGES} label={tx('খতমের অগ্রগতি', 'Khatam progress')} />
        <p className="mt-2 text-muted">{tx(`দিন ${num(s.dayIndex)}/${num(plan.days)}, শেষ দিন ${date(fromDateKey(s.endDate)!)}`, `Day ${s.dayIndex}/${plan.days}, last day ${date(fromDateKey(s.endDate)!)}`)}</p>
      </div>
      {s.complete ? <Note>{tx('আলহামদুলিল্লাহ, খতম সম্পন্ন হয়েছে।', 'Alhamdulillah, the khatam is complete.')}</Note> : (
        <Section title={tx('আজকের অংশ', "Today's portion")}>
          {s.notStarted ? <p>{tx(`শুরু হবে ${date(fromDateKey(plan.start)!)}`, `Starts ${date(fromDateKey(plan.start)!)}`)}</p> : (
            <>
              <p className="font-display text-2xl">{tx(`পৃষ্ঠা ${num(s.from + 1)}–${num(s.until)}`, `Pages ${s.from + 1}–${s.until}`)}</p>
              {s.todayDone && <p role="status" className="text-gold-ink">{tx('আজকের অংশ সম্পন্ন', "Today's portion is done")}</p>}
              {s.behind > 0 && !s.todayDone && <p className="text-muted">{tx(`সমান গতির চেয়ে ${num(s.behind)} পৃষ্ঠা পিছিয়ে; বাকি দিনে ভাগ করে দেওয়া হয়েছে।`, `${s.behind} pages behind an even pace; spread over the remaining days.`)}</p>}
              {s.overdue && <p className="text-muted">{tx('পরিকল্পনার সময় পেরিয়ে গেছে। বাকি অংশ এখনো পড়তে পারেন।', 'The planned period has passed. You can still finish.')}</p>}
            </>
          )}
          <p className="mt-2 text-muted">{tx(`পরের পড়া: সূরা ${surah.bn}, আয়াত ${num(next.ayah)} (পারা ${num(juzOf(next))})`, `Next: ${surah.bn} ${next.ayah} (juz ${juzOf(next)})`)}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to={`/quran/${next.surah}?ayah=${next.ayah}`} className={buttonClass('primary')}>{tx('পড়তে যান', 'Read now')}</Link>
            {!s.notStarted && !s.todayDone && <Button onClick={() => void save(s.until)}>{tx('আজকের অংশ পড়েছি', "I read today's portion")}</Button>}
          </div>
        </Section>
      )}
      <Section title={tx('নিজে ঠিক করুন', 'Adjust manually')}>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (pageValid) void save(page) }}>
          <label className="block">{tx('মোট কত পৃষ্ঠা পড়া হয়েছে', 'Total pages finished')}<input type="number" inputMode="numeric" min={0} max={TOTAL_PAGES} className="field mt-1" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
          <button type="submit" className={buttonClass()} disabled={!pageValid}>{tx('সংরক্ষণ', 'Save')}</button>
        </form>
        <p className="mt-3 text-sm text-muted">{tx('পড়ার সময় আয়াতের নিচে দুই-টিক চিহ্ন চেপেও অগ্রগতি রাখা যায়। এটি দিনলিপির পৃষ্ঠার হিসাব থেকে আলাদা। উপমহাদেশে ছাপা মুসহাফের পৃষ্ঠা নম্বর ভিন্ন হতে পারে।', 'You can also tap the double tick under an ayah. This is separate from the pages logged in the daily tracker. South Asian printed mushafs number pages differently.')}</p>
      </Section>
      <Button variant="danger" onClick={() => setRemoving(true)}>{tx('পরিকল্পনা মুছুন', 'Delete plan')}</Button>
      <ConfirmDialog open={removing} danger title={tx('খতম পরিকল্পনা মুছবেন?', 'Delete this plan?')} confirmLabel={tx('মুছুন', 'Delete')} onClose={() => setRemoving(false)} onConfirm={() => { setRemoving(false); void db.meta.delete('khatam') }}>
        {tx('এই পরিকল্পনার অগ্রগতি মুছে যাবে।', 'Its progress will be removed.')}
      </ConfirmDialog>
    </div>
  )
}
