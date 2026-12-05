import { Link } from 'react-router'
import { CheckRow, Counter } from '../../../components/ui/controls'
import { Bar, Button, buttonClass, ErrorState, Loading, Section } from '../../../components/ui/primitives'
import { Segmented } from '../../../components/ui/Segmented'
import { bumpQuran, bumpTaraweeh, bumpWorship, LIMITS, markRemainingPrayers, patchSalah, patchWorship, setFasting, setQuran, toggleDua, type QuranField } from '../../../db/repo'
import { FAST_STATES, type FastState } from '../../../db/schema'
import { prayedCount } from '../../../db/stats'
import { useI18n } from '../../../i18n'
import { useContent } from '../../../services/useContent'
import { CATEGORIES, loadDuas, type Dua } from '../../duas/data'
import { PrayerRows } from '../PrayerRows'
import type { Day } from '../useDay'

export const FAST_NAMES: Record<FastState, [string, string]> = { fasted: ['রেখেছি', 'Fasted'], notFasting: ['রাখিনি', 'Not fasting'], madeUp: ['কাজা আদায়', 'Made up'] }

export function FastingSection({ day, possibleEid }: { day: Day; possibleEid: boolean }) {
  const { tx } = useI18n()
  return (
    <Section title={tx('রোজা', 'Fasting')}>
      {possibleEid && <p className="mb-2 text-sm text-muted">{tx('এই দিনটি ঈদ হতে পারে। চাঁদ দেখার ঘোষণা মেনে চলুন; ঈদের দিনে রোজা রাখা হয় না।', 'This day may be Eid. Follow the moon-sighting announcement; there is no fasting on Eid.')}</p>}
      <Segmented
        legend={tx('এই দিনের রোজা', 'Fast for this day')} hideLegend value={day.fasting?.status}
        options={FAST_STATES.map((value) => ({ value, label: tx(...FAST_NAMES[value]) }))}
        onChange={(v) => void setFasting(day.date, v)}
      />
      {day.fasting && <Button variant="quiet" className="mt-1" onClick={() => void setFasting(day.date, undefined)}>{tx('রোজার রেকর্ড মুছুন', 'Clear fasting record')}</Button>}
    </Section>
  )
}

export function SalahSection({ day }: { day: Day }) {
  const { tx, num } = useI18n()
  const done = prayedCount(day.salah)
  return (
    <Section title={tx('পাঁচ ওয়াক্ত ফরজ নামাজ', 'Five obligatory prayers')} action={<span className="text-muted">{num(done)}/{num(5)}</span>}>
      <Bar value={done / 5} label={tx('আদায়কৃত নামাজ', 'Prayers recorded')} />
      <PrayerRows date={day.date} record={day.salah} />
      {done < 5 && <Button variant="quiet" onClick={() => void markRemainingPrayers(day.date)}>{tx('বাকি সব ওয়াক্তে আদায় করেছি', 'Mark the rest as on time')}</Button>}
    </Section>
  )
}

export function NightPrayerSection({ day }: { day: Day }) {
  const { tx } = useI18n()
  return (
    <Section title={tx('তারাবিহ ও তাহাজ্জুদ', 'Taraweeh and Tahajjud')}>
      <Counter label={tx('তারাবিহ (রাকাত)', 'Taraweeh (rakʻahs)')} value={day.salah?.taraweeh ?? 0} step={2} quick={[8, 20]} max={LIMITS.taraweeh} onBump={(d) => void bumpTaraweeh(day.date, d)} onSet={(v) => void patchSalah(day.date, { taraweeh: v })} />
      <CheckRow label={tx('তাহাজ্জুদ', 'Tahajjud')} checked={!!day.salah?.tahajjud} onChange={(v) => void patchSalah(day.date, { tahajjud: v })} />
    </Section>
  )
}

const QURAN_ROWS: Array<{ field: QuranField; name: [string, string]; step: number; quick: number[] }> = [
  { field: 'pages', name: ['পড়া পৃষ্ঠা', 'Pages read'], step: 1, quick: [5, 10, 20] },
  { field: 'juz', name: ['পড়া পারা (জুয)', 'Juz read'], step: 0.25, quick: [0.5, 1] },
  { field: 'minutes', name: ['পড়ার মিনিট', 'Reading minutes'], step: 5, quick: [15, 30] },
  { field: 'listenMinutes', name: ['তিলাওয়াত শোনা (মিনিট)', 'Listening (minutes)'], step: 5, quick: [15, 30] },
]

export function QuranSection({ day }: { day: Day }) {
  const { tx } = useI18n()
  return (
    <Section title={tx('কুরআন', 'Quran')} action={<Link to="/quran" className={buttonClass('quiet')}>{tx('পড়তে যান', 'Open reader')}</Link>}>
      {QURAN_ROWS.map((r) => (
        <Counter key={r.field} label={tx(...r.name)} value={day.quran?.[r.field] ?? 0} step={r.step} quick={r.quick} max={LIMITS[r.field]} onBump={(d) => void bumpQuran(day.date, r.field, d)} onSet={(v) => void setQuran(day.date, r.field, v)} />
      ))}
      <p className="text-sm text-muted">{tx('পৃষ্ঠা ও পারা আলাদাভাবে রাখা হয়, একটি থেকে অন্যটি হিসাব করা হয় না।', 'Pages and Juz are recorded separately; neither is calculated from the other.')}</p>
    </Section>
  )
}

const DHIKR: Array<['istighfar' | 'durood', [string, string]]> = [['istighfar', ['ইস্তিগফার', 'Istighfar']], ['durood', ['দরুদ', 'Durood']]]

export function DhikrSection({ day }: { day: Day }) {
  const { tx } = useI18n()
  return (
    <Section title={tx('আজকার ও জিকির', 'Adhkar and dhikr')}>
      <CheckRow label={tx('সকালের আজকার', 'Morning adhkar')} checked={!!day.worship?.morning} onChange={(v) => void patchWorship(day.date, { morning: v })} />
      <CheckRow label={tx('সন্ধ্যার আজকার', 'Evening adhkar')} checked={!!day.worship?.evening} onChange={(v) => void patchWorship(day.date, { evening: v })} />
      {DHIKR.map(([field, name]) => (
        <Counter key={field} label={tx(...name)} value={day.worship?.[field] ?? 0} quick={[10, 33, 100]} max={LIMITS[field]} onBump={(d) => void bumpWorship(day.date, field, d)} onSet={(v) => void patchWorship(day.date, { [field]: v })} />
      ))}
    </Section>
  )
}

const isRamadan = (d: Dua) => d.id === 'iftar' || d.id === 'qadr'

export function DuaSection({ day }: { day: Day }) {
  const { tx, num } = useI18n()
  const duas = useContent('duas', loadDuas)
  const done = new Set(day.worship?.duaIds)
  const chip = (id: string, title: [string, string]) => (
    <button key={id} type="button" aria-pressed={done.has(id)} onClick={() => void toggleDua(day.date, id)}
      className="min-h-11 rounded-full border border-edge px-4 text-sm hover:bg-sunken aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-on-primary disabled:opacity-45">
      {tx(...title)}
    </button>
  )
  return (
    <Section title={tx('দোয়া', 'Duas')} action={<span className="text-muted">{tx(`${num(done.size)}টি পড়েছি`, `${done.size} completed`)}</span>}>
      {duas.error ? <ErrorState message={tx('দোয়ার তালিকা আনা গেল না।', 'Could not load the dua list.')} onRetry={duas.retry} />
        : !duas.data ? <Loading />
        : (
          <>
            <div className="flex flex-wrap gap-2">{duas.data.filter((d) => !d.guidance && (isRamadan(d) || done.has(d.id))).map((d) => chip(d.id, d.title))}</div>
            <details className="mt-2">
              <summary className="min-h-11 py-2 text-gold-ink">{tx('আরও দোয়া', 'More duas')}</summary>
              {CATEGORIES.map((c) => {
                const list = duas.data!.filter((d) => !d.guidance && !isRamadan(d) && d.categories[0] === c.id && !done.has(d.id))
                return list.length === 0 ? null : (
                  <div key={c.id} className="mt-2">
                    <h3 className="mb-1 text-base">{tx(c.bn, c.en)}</h3>
                    <div className="flex flex-wrap gap-2">{list.map((d) => chip(d.id, d.title))}</div>
                  </div>
                )
              })}
            </details>
            <Link to="/duas" className={buttonClass('quiet')}>{tx('দোয়াগুলো পড়ুন', 'Read the duas')}</Link>
          </>
        )}
    </Section>
  )
}
