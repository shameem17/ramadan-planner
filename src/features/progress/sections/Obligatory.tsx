import { Section } from '../../../components/ui/primitives'
import type { PRAYERS } from '../../../db/schema'
import { useI18n } from '../../../i18n'
import { TIME_NAMES } from '../../../services/prayer'
import type { Analysis } from '../analytics'
import { DayBars, NameBars, SALAH_SERIES } from '../charts'
import { FAST_LABELS, SALAH_LABELS } from '../names'
import { DayCells, Figures, Legend } from '../parts'
import type { DayLabels } from '../useDayLabels'

const FAST_CELLS = { fasted: 'bg-primary text-on-primary', madeUp: 'border-2 border-primary', notFasting: 'bg-(--series-2)/30', none: 'border border-dashed border-edge' } as const
const FAST_MARKS = { fasted: '', madeUp: 'ক', notFasting: '–', none: '' } as const

export function FastingSection({ analysis: a, labels }: { analysis: Analysis; labels: DayLabels }) {
  const { tx, num } = useI18n()
  const f = a.fasting
  return (
    <Section title={tx('রোজার হিসাব', 'Fasting statistics')}>
      <Figures items={[
        { label: tx(...FAST_LABELS.fasted), value: num(f.fasted), detail: tx(`${num(a.dayCount)} দিনের মধ্যে`, `of ${a.dayCount} days`) },
        { label: tx(...FAST_LABELS.notFasting), value: num(f.notFasting) },
        { label: tx(...FAST_LABELS.madeUp), value: num(f.madeUp) },
        { label: tx(...FAST_LABELS.none), value: num(f.unrecorded) },
      ]} />
      <p className="my-3">{tx(`টানা রোজার দীর্ঘতম ধারা: ${num(f.longest)} দিন`, `Longest run of fasted days: ${f.longest}`)}</p>
      <DayCells label={tx('দিনভিত্তিক রোজা', 'Fasting by day')} size="size-8" cells={a.rows.map((r) => {
        const k = r.fasting ?? 'none'
        return { key: r.date, title: `${labels.long(r.date)}: ${tx(...FAST_LABELS[k])}`, className: FAST_CELLS[k], text: k === 'fasted' ? labels.short(r.date).split(' ')[0] : FAST_MARKS[k] && tx(FAST_MARKS[k], k === 'madeUp' ? 'M' : '–') }
      })} />
      <div className="mt-2"><Legend marks={(['fasted', 'madeUp', 'notFasting', 'none'] as const).map((k) => ({ key: k, label: tx(...FAST_LABELS[k]), className: FAST_CELLS[k] }))} /></div>
    </Section>
  )
}

export function SalahSection({ analysis: a, labels }: { analysis: Analysis; labels: DayLabels }) {
  const { tx, num } = useI18n()
  const s = a.salah
  const series = SALAH_SERIES.map((x) => ({ ...x, label: tx(...SALAH_LABELS[x.key]) }))
  return (
    <Section title={tx('নামাজের ধারাবাহিকতা', 'Salah consistency')}>
      <Figures items={[
        { label: tx('ওয়াক্ত লেখা', 'Prayers recorded'), value: `${num(s.done)}/${num(s.total)}` },
        { label: tx('পাঁচ ওয়াক্তই লেখা দিন', 'Days with all five'), value: `${num(s.completeDays)}/${num(a.dayCount)}` },
        { label: tx('দীর্ঘতম টানা ধারা', 'Longest run'), value: num(s.longest), detail: tx('পাঁচ ওয়াক্তের দিন', 'days with all five') },
        s.current === null ? { label: tx(...SALAH_LABELS.none), value: num(s.none), detail: tx('ওয়াক্ত', 'prayers') } : { label: tx('চলমান ধারা', 'Current run'), value: num(s.current), detail: tx('দিন', 'days') },
      ]} />
      <p className="mt-2 text-sm text-muted">{tx(`জামাতে ${num(s.jamaah)}, ওয়াক্তে ${num(s.onTime)}, কাজা ${num(s.qada)}, লেখা হয়নি ${num(s.none)}। “লেখা হয়নি” মানে নামাজ ছুটেছে, তা নয়।`, `Jamaah ${s.jamaah}, on time ${s.onTime}, qada ${s.qada}, not recorded ${s.none}. “Not recorded” does not mean missed.`)}</p>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <NameBars title={tx('ওয়াক্ত অনুযায়ী', 'By prayer')} summary={s.byPrayer.map((p) => `${tx(...TIME_NAMES[p.prayer])}: ${num(a.dayCount - p.none)}`).join(', ')}
          data={s.byPrayer.map((p) => ({ x: p.prayer, jamaah: p.jamaah, onTime: p.onTime, qada: p.qada }))} series={series} yMax={a.dayCount}
          xLabel={(k) => tx(...TIME_NAMES[k as (typeof PRAYERS)[number]])} xTitle={tx('ওয়াক্ত', 'Prayer')} />
        <DayBars title={tx('দিন অনুযায়ী', 'By day')} summary={tx(`${num(a.dayCount)} দিনে ${num(s.done)} ওয়াক্ত`, `${s.done} prayers over ${a.dayCount} days`)}
          data={a.rows.map((r) => ({ x: r.date, jamaah: r.jamaah, onTime: r.onTime, qada: r.qada }))} series={series} yMax={5} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} />
      </div>
    </Section>
  )
}

