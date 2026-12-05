import { Link } from 'react-router'
import { Bar, buttonClass, Section } from '../../../components/ui/primitives'
import { useI18n } from '../../../i18n'
import { GoalList } from '../../planner/GoalList'
import { VOLUNTARY_ITEMS, type VoluntaryItem } from '../../tracker/logic'
import type { Analysis } from '../analytics'
import { DayBars, NameBars } from '../charts'
import { ITEM_NAMES, METRIC_NOTES } from '../names'
import { DayCells, Figures } from '../parts'
import type { DayLabels } from '../useDayLabels'

export function VoluntarySection({ analysis: a }: { analysis: Analysis }) {
  const { tx, num } = useI18n()
  const t = a.totals
  const own = a.habits.filter((h) => h.habit.area === 'worship')
  const data = [...VOLUNTARY_ITEMS.map((i) => ({ x: i as string, days: a.voluntaryDays[i] })), ...own.map((h) => ({ x: h.habit.id, days: h.days }))]
  const name = (x: string) => own.find((h) => h.habit.id === x)?.habit.title ?? tx(...ITEM_NAMES[x as VoluntaryItem])
  return (
    <Section title={tx('নফল ইবাদত', 'Voluntary worship')}>
      <Figures items={[
        { label: tx('তারাবিহ রাকাত', 'Taraweeh rakʻahs'), value: num(t.taraweeh), detail: tx(`${num(a.taraweehNights)} রাতে`, `over ${a.taraweehNights} nights`) },
        { label: tx('তাহাজ্জুদের রাত', 'Tahajjud nights'), value: num(a.tahajjudNights) },
        { label: tx('ইস্তিগফার / দরুদ', 'Istighfar / durood'), value: <span className="text-xl">{num(t.istighfar)} / {num(t.durood)}</span> },
        { label: tx('দোয়া', 'Duas'), value: num(t.duas) },
      ]} />
      <div className="mt-6">
        <NameBars title={tx(`কত দিনে লেখা হয়েছে (${num(a.dayCount)} দিনের মধ্যে)`, `Days recorded (out of ${a.dayCount})`)} summary={data.map((d) => `${name(d.x)}: ${num(d.days)}`).join(', ')}
          data={data} series={[{ key: 'days', label: tx('দিন', 'Days'), color: 'var(--series-1)', swatch: 'bg-(--series-1)' }]} xLabel={name} xTitle={tx('আমল', 'Practice')} yMax={a.dayCount} />
      </div>
    </Section>
  )
}

export function HabitSection({ analysis: a, labels, readOnly }: { analysis: Analysis; labels: DayLabels; readOnly: boolean }) {
  const { tx, num } = useI18n()
  const personal = a.habits.filter((h) => h.habit.area !== 'worship')
  return (
    <Section title={tx('অভ্যাসের ধারাবাহিকতা', 'Habit consistency')}>
      {personal.length === 0 ? (
        <><p className="mb-3 text-muted">{tx('এখনো কোনো ব্যক্তিগত অভ্যাস নেই।', 'No personal habits yet.')}</p>{!readOnly && <Link to="/tracker" className={buttonClass()}>{tx('অভ্যাস যোগ করুন', 'Add a habit')}</Link>}</>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">{tx('প্রতিটি অভ্যাস আলাদা। গণনার অভ্যাস বর্তমান লক্ষ্যমাত্রা পূরণ হলে সেদিন সম্পন্ন ধরা হয়। অভ্যাস যোগ করার আগের দিনগুলোও মোট দিনের মধ্যে আছে।', 'Each habit stands alone. A counted habit is done on days it reached its current target. Days before the habit was added are included in the total.')}</p>
          <ul className="space-y-5">
            {personal.map(({ habit, days }) => (
              <li key={habit.id}>
                <div className="flex justify-between gap-3"><span className="min-w-0 break-words font-semibold">{habit.title}</span><span className="shrink-0 text-muted">{tx(`${num(days)}/${num(a.dayCount)} দিন`, `${days}/${a.dayCount} days`)}</span></div>
                <div className="mt-1"><DayCells label={habit.title} size="size-4" cells={a.rows.map((r) => {
                  const done = r.habitsDone.includes(habit.id)
                  return { key: r.date, title: `${labels.long(r.date)}: ${done ? tx('সম্পন্ন', 'done') : tx('সম্পন্ন নয়', 'not done')}`, className: done ? 'bg-primary' : 'border border-edge' }
                })} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  )
}

export function DeedsSummary({ analysis: a, labels }: { analysis: Analysis; labels: DayLabels }) {
  const { tx, num } = useI18n()
  const t = a.totals
  const series = [
    { key: 'sadaqah', label: tx('সদকা', 'Sadaqah'), color: 'var(--series-2)', swatch: 'bg-(--series-2)' },
    { key: 'deeds', label: tx('ভালো কাজ', 'Good deeds'), color: 'var(--series-1)', swatch: 'bg-(--series-1)' },
  ]
  return (
    <Section title={tx('সদকা ও ভালো কাজ', 'Good deeds summary')}>
      <Figures items={[{ label: series[0]!.label, value: num(t.sadaqah) }, { label: series[1]!.label, value: num(t.deeds) }, { label: tx('যত দিনে লেখা', 'Days with an entry'), value: `${num(a.deedDays)}/${num(a.dayCount)}` }]} />
      {a.deedList.length === 0 ? <p className="mt-3 text-muted">{tx('এই সময়কালে কিছু লেখা হয়নি।', 'Nothing recorded in this period.')}</p> : (
        <>
          <div className="mt-6"><DayBars title={tx('প্রতিদিনের সংখ্যা', 'Entries per day')} summary={tx(`${num(a.deedList.length)}টি লেখা`, `${a.deedList.length} entries`)} data={a.rows.map((r) => ({ x: r.date, sadaqah: r.sadaqah, deeds: r.deeds }))} series={series} xLabel={labels.short} rowLabel={labels.long} xTitle={labels.axis} /></div>
          <h3 className="mb-1 mt-4 text-base">{tx('সাম্প্রতিক লেখা', 'Latest entries')}</h3>
          <ul>
            {a.deedList.slice(-5).reverse().map((d) => (
              <li key={d.id} className="flex flex-wrap justify-between gap-x-3 border-b border-line py-2"><span className="min-w-0 break-words">{d.text}</span><span className="text-sm text-muted">{d.type === 'sadaqah' ? series[0]!.label : series[1]!.label}, {labels.long(d.date)}</span></li>
            ))}
          </ul>
        </>
      )}
    </Section>
  )
}

export function GoalSection({ analysis: a, dates, sample }: { analysis: Analysis; dates: string[]; sample: boolean }) {
  const { tx, num } = useI18n()
  const { items, reached } = a.goals
  const kinds = [...new Set(items.map((i) => i.goal.metric))]
  return (
    <Section title={tx('ব্যক্তিগত লক্ষ্য পূরণ', 'Personal goal completion')}>
      {sample ? <p className="text-muted">{tx('নমুনা চলাকালে আপনার লক্ষ্য লুকানো থাকে।', 'Your goals are hidden during the preview.')}</p> : (
        <>
          {items.length > 0 && (
            <>
              <p className="mb-1 font-display text-2xl">{tx(`${num(items.length)}টি লক্ষ্যের ${num(reached)}টি পূরণ`, `${reached} of ${items.length} goals reached`)}</p>
              <Bar value={reached / items.length} label={tx('পূরণ হওয়া লক্ষ্য', 'Goals reached')} />
              <ul className="my-3 text-sm text-muted">{kinds.map((k) => <li key={k}>{tx(...METRIC_NOTES[k])}</li>)}</ul>
            </>
          )}
          <GoalList dates={dates} />
        </>
      )}
    </Section>
  )
}
