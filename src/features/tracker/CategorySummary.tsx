import { Bar } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import type { DaySummary } from './logic'
import { FAST_NAMES } from './sections/WorshipSections'

/** Four separate categories. There is deliberately no combined figure. */
export function CategorySummary({ summary, onOpen }: { summary: DaySummary; onOpen?: (id: string) => void }) {
  const { tx, num } = useI18n()
  const { salah, fasting, voluntary, habits } = summary
  const of = (a: number, b: number) => `${num(a)}/${num(b)}`
  const tiles = [
    { id: 'salah', name: tx('ফরজ নামাজ', 'Salah'), value: of(salah.done, salah.total), ratio: salah.done / salah.total },
    { id: 'fasting', name: tx('রোজা', 'Fasting'), value: fasting ? tx(...FAST_NAMES[fasting]) : tx('লেখা হয়নি', 'Not recorded'), ratio: fasting === 'fasted' || fasting === 'madeUp' ? 1 : 0 },
    { id: 'voluntary', name: tx('নফল ইবাদত', 'Voluntary'), value: tx(`${num(voluntary.done)}টি`, `${voluntary.done} done`), ratio: voluntary.done / voluntary.total },
    { id: 'habits', name: tx('ব্যক্তিগত অভ্যাস', 'Habits'), value: habits.total ? of(habits.done, habits.total) : tx('নেই', 'None yet'), ratio: habits.total ? habits.done / habits.total : 0 },
  ]
  return (
    <ul aria-label={tx('দিনের অগ্রগতি', "Day's progress")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((t) => {
        const body = (
          <>
            <span className="block text-sm text-muted">{t.name}</span>
            <span className="mb-1 block font-display text-xl">{t.value}</span>
            <Bar value={t.ratio} label={t.name} />
          </>
        )
        const box = 'block w-full rounded-md border border-line bg-surface p-3 text-left'
        return (
          <li key={t.id} data-testid={`summary-${t.id}`}>
            {onOpen ? <button type="button" className={`${box} hover:bg-sunken`} onClick={() => onOpen(t.id)}>{body}</button> : <div className={box}>{body}</div>}
          </li>
        )
      })}
    </ul>
  )
}
