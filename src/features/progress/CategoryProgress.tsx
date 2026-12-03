import type { ReactNode } from 'react'
import { Bar, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { periodSummary, VOLUNTARY_ITEMS, type AllRecords, type VoluntaryItem } from '../tracker/logic'

const ITEM_NAMES: Record<VoluntaryItem, [string, string]> = {
  taraweeh: ['তারাবিহ', 'Taraweeh'], tahajjud: ['তাহাজ্জুদ', 'Tahajjud'], quranRead: ['কুরআন পাঠ', 'Quran reading'], quranListen: ['তিলাওয়াত শোনা', 'Quran listening'],
  morning: ['সকালের আজকার', 'Morning adhkar'], evening: ['সন্ধ্যার আজকার', 'Evening adhkar'], istighfar: ['ইস্তিগফার', 'Istighfar'], durood: ['দরুদ', 'Durood'],
  dua: ['দোয়া', 'Duas'], deeds: ['সদকা ও ভালো কাজ', 'Sadaqah and deeds'],
}

function Row({ name, value, of }: { name: string; value: number; of: number }) {
  const { num } = useI18n()
  return (
    <li className="py-1">
      <div className="flex justify-between gap-3"><span className="min-w-0 break-words">{name}</span><span className="text-muted">{num(value)}/{num(of)}</span></div>
      <Bar value={of ? value / of : 0} label={name} />
    </li>
  )
}

const Totals = ({ items }: { items: Array<[string, ReactNode]> }) => (
  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
    {items.map(([k, v]) => <div key={k} className="flex justify-between gap-2 border-b border-line"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}
  </dl>
)

/** Progress over a range of dates, one block per category and no combined score. */
export function CategoryProgress({ records, dates }: { records: AllRecords; dates: string[] }) {
  const { tx, num } = useI18n()
  if (!dates.length) return <p className="text-muted">{tx('এই সময়কাল এখনো শুরু হয়নি। দিনগুলো এলে মাসের অগ্রগতি এখানে দেখা যাবে।', 'This period has not started yet. Monthly progress appears as the days arrive.')}</p>
  const s = periodSummary(records, dates)
  const n = s.dayCount
  const t = s.totals
  const personal = s.habits.filter((h) => h.habit.area !== 'worship')
  const own = s.habits.filter((h) => h.habit.area === 'worship')
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
      <p className="text-sm text-muted sm:col-span-2">{tx(`${num(n)} দিনের হিসাব। চারটি ভাগ আলাদা; কোনো মিলিত স্কোর নেই।`, `${n} days counted. The four categories are separate; there is no combined score.`)}</p>
      <div data-testid="progress-salah">
        <Section title={tx('ফরজ নামাজ', 'Salah')}>
          <ul><Row name={tx('আদায়কৃত ওয়াক্ত', 'Prayers recorded')} value={s.salah.done} of={s.salah.total} /></ul>
          <Totals items={[[tx('জামাতে', 'Jamaah'), num(s.salah.jamaah)], [tx('ওয়াক্তে', 'On time'), num(s.salah.onTime)], [tx('কাজা', 'Qada'), num(s.salah.qada)]]} />
        </Section>
      </div>
      <div data-testid="progress-fasting">
        <Section title={tx('রোজা', 'Fasting')}>
          <ul><Row name={tx('রোজা রেখেছি', 'Days fasted')} value={s.fasting.fasted} of={n} /></ul>
          <Totals items={[[tx('রাখিনি', 'Not fasting'), num(s.fasting.notFasting)], [tx('কাজা আদায়', 'Made up'), num(s.fasting.madeUp)]]} />
        </Section>
      </div>
      <div data-testid="progress-voluntary">
        <Section title={tx('নফল ইবাদত (যত দিন)', 'Voluntary worship (days)')}>
          <ul>
            {VOLUNTARY_ITEMS.map((i) => <Row key={i} name={tx(...ITEM_NAMES[i])} value={s.voluntaryDays[i]} of={n} />)}
            {own.map((h) => <Row key={h.habit.id} name={h.habit.title} value={h.days} of={n} />)}
          </ul>
          <Totals items={([
            [['পৃষ্ঠা', 'Pages'], t.pages], [['পারা', 'Juz'], t.juz], [['পড়ার মিনিট', 'Reading min'], t.minutes], [['শোনার মিনিট', 'Listening min'], t.listenMinutes],
            [['তারাবিহ রাকাত', 'Taraweeh rakʻahs'], t.taraweeh], [['ইস্তিগফার', 'Istighfar'], t.istighfar], [['দরুদ', 'Durood'], t.durood], [['দোয়া', 'Duas'], t.duas],
            [['সদকা', 'Sadaqah'], t.sadaqah], [['ভালো কাজ', 'Good deeds'], t.deeds],
          ] as Array<[[string, string], number]>).map(([name, v]) => [tx(...name), num(v)])} />
        </Section>
      </div>
      <div data-testid="progress-habits">
        <Section title={tx('ব্যক্তিগত অভ্যাস (যত দিন)', 'Personal habits (days)')}>
          {personal.length === 0 ? <p className="text-muted">{tx('এখনো কোনো ব্যক্তিগত অভ্যাস নেই।', 'No personal habits yet.')}</p> : <ul>{personal.map((h) => <Row key={h.habit.id} name={h.habit.title} value={h.days} of={n} />)}</ul>}
          <Totals items={[[tx('ডায়েরি লেখা দিন', 'Journal days'), num(s.journalDays)]]} />
        </Section>
      </div>
    </div>
  )
}
