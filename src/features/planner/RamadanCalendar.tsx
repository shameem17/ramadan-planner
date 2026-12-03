import { MoonPhase } from '../../components/ui/MoonPhase'
import { cx } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { toDateKey, type RamadanSeason } from '../../lib/date'
import type { DaySummary } from '../tracker/logic'

const TENTHS: Array<[string, string]> = [['রহমতের দশ দিন', 'First ten days'], ['মাগফিরাতের দশ দিন', 'Second ten days'], ['শেষ দশক', 'Last ten days']]

/** Four marks, one per category, always in the same order. */
function Marks({ s }: { s: DaySummary }) {
  const fills = [
    s.salah.done / s.salah.total,
    s.fasting === 'fasted' || s.fasting === 'madeUp' ? 1 : 0,
    s.voluntary.done / s.voluntary.total,
    s.habits.total ? s.habits.done / s.habits.total : 0,
  ]
  return (
    <span aria-hidden className="mt-1 flex gap-0.5">
      {fills.map((f, i) => (
        <span key={i} className="flex h-4 w-1.5 items-end overflow-hidden rounded-full bg-white/20">
          <span className="w-full bg-gold" style={{ height: `${f * 100}%` }} />
        </span>
      ))}
    </span>
  )
}

export function RamadanCalendar({ season, selected, today, summaries, noted, onSelect }: {
  season: RamadanSeason; selected: number; today: string; summaries: DaySummary[] | undefined; noted: Set<string>; onSelect: (index: number) => void
}) {
  const { tx, num, date: fmt } = useI18n()
  return (
    <div className="space-y-6">
      {TENTHS.map((name, tenth) => (
        <section key={tenth} aria-label={tx(...name)}>
          <h2 className="mb-2 text-lg">{tx(...name)}</h2>
          <div className="night grid grid-cols-5 gap-1 rounded-lg p-2 sm:grid-cols-10">
            {season.days.slice(tenth * 10, tenth * 10 + 10).map((d, j) => {
              const i = tenth * 10 + j
              const key = toDateKey(d)
              const s = summaries?.[i]
              const record = s && tx(`, নামাজ ${num(s.salah.done)}/${num(5)}, নফল ${num(s.voluntary.done)}টি, অভ্যাস ${num(s.habits.done)}/${num(s.habits.total)}${s.fasting === 'fasted' ? ', রোজা রেখেছি' : ''}`, `, prayers ${s.salah.done}/5, voluntary ${s.voluntary.done}, habits ${s.habits.done}/${s.habits.total}${s.fasting === 'fasted' ? ', fasted' : ''}`)
              return (
                <button key={key} type="button" aria-pressed={i === selected} onClick={() => onSelect(i)}
                  aria-label={`${tx('রমজান', 'Ramadan')} ${num(i + 1)}, ${fmt(d)}${record ?? ''}${noted.has(key) ? tx(', নোট আছে', ', has a note') : ''}${i >= season.length ? tx(', চাঁদ দেখা সাপেক্ষে', ', depends on moon sighting') : ''}`}
                  className={cx('flex min-h-24 flex-col items-center justify-center rounded-md border transition-colors', i === selected ? 'border-gold bg-white/15' : 'border-transparent hover:bg-white/10', i >= season.length && 'border-dashed !border-white/40', key === today && 'ring-1 ring-gold')}>
                  <MoonPhase day={i + 1} className="size-5" />
                  <span className={cx('font-display text-lg', i >= 20 && i % 2 === 0 && 'text-gold')}>{num(i + 1)}{noted.has(key) && <span aria-hidden className="ml-0.5 align-top text-gold">•</span>}</span>
                  {s && <Marks s={s} />}
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <p className="text-sm text-muted">
        {tx('প্রতিটি দিনের চারটি দাগ বাঁ থেকে: ফরজ নামাজ, রোজা, নফল ইবাদত, ব্যক্তিগত অভ্যাস। বিন্দু মানে নোট আছে। শেষ দশকের বিজোড় তারিখ সোনালি।', 'The four marks on each day, left to right: Salah, fasting, voluntary worship, personal habits. A dot means there is a note. Odd nights of the last ten are in gold.')}
        {season.length < 30 && ` ${tx('ক্যালেন্ডার অনুযায়ী এবার ২৯ দিন; ৩০তম দিনটি (ড্যাশ ঘর) চাঁদ দেখার উপর নির্ভরশীল।', 'The calendar gives 29 days; the 30th (dashed) depends on moon sighting.')}`}
      </p>
    </div>
  )
}
