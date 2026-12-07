import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { DayText } from '../../components/ui/DayText'
import { PageHeader } from '../../components/ui/PageHeader'
import { IconButton, Loading, Note, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { useHijriToday } from '../prayer/useHijriToday'
import { addDays, fromDateKey, ramadanSeason, toDateKey, toHijri } from '../../lib/date'
import { scrollBehavior } from '../../lib/motion'
import { useToday } from '../../lib/useToday'
import { usePreferences } from '../../stores/preferences'
import { CategorySummary } from './CategorySummary'
import { DayStrip } from './DayStrip'
import { daySummary } from './logic'
import { DeedsSection } from './sections/DeedsSection'
import { HabitsSection } from './sections/HabitsSection'
import { DhikrSection, DuaSection, FastingSection, NightPrayerSection, QuranSection, SalahSection } from './sections/WorshipSections'
import { useDay } from './useDay'

export function TrackerPage() {
  const { t, tx, num, date: fmt } = useI18n()
  const today = useToday()
  const afterMaghrib = useHijriToday().afterMaghrib
  const offset = usePreferences((s) => s.hijriOffset)
  const navigate = useNavigate()
  const todayKey = toDateKey(today)
  const param = useParams().date
  const selected = (param ? fromDateKey(param) : null) ?? addDays(today, 0)
  const key = toDateKey(selected)
  const day = useDay(key)
  // After Maghrib (if chosen) the date shown is the next Islamic day's. Records stay under the civil date.
  const evening = afterMaghrib && key === todayKey
  const labelDate = evening ? addDays(selected, 1) : selected
  const labelKey = toDateKey(labelDate)
  const hijri = toHijri(labelDate, offset)
  const season = ([0, 1] as const).map((back) => ramadanSeason(today, offset, back)).find((s) => s.days.some((d) => toDateKey(d) === labelKey))
  const ramadanDay = season ? season.days.findIndex((d) => toDateKey(d) === labelKey) + 1 : 0
  // Future days can be opened and planned, but nothing can be recorded as done yet.
  const locked = key > todayKey
  const go = (d: Date) => navigate(toDateKey(d) === todayKey ? '/tracker' : `/tracker/${toDateKey(d)}`)
  const jump = (id: string) => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  const group = (id: string, title: string, children: React.ReactNode) => (
    <div id={`cat-${id}`} className="scroll-mt-4 space-y-8">
      <h2 className="rounded-sm bg-wash px-3 py-2 text-lg">{title}</h2>
      {children}
    </div>
  )

  return (
    <>
      <PageHeader
        title={season && ramadanDay > season.length ? tx(`রমজান ${num(ramadanDay)} অথবা ঈদ`, `Ramadan ${ramadanDay} or Eid`)
          : ramadanDay ? `${tx('রমজান', 'Ramadan')} ${num(ramadanDay)}` : tx('দৈনিক আমল', 'Daily Tracker')}
        sub={`${fmt(selected, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${num(hijri.day)} ${t.hijriMonths[hijri.month - 1]}`}
        actions={
          <div className="flex w-full min-w-0 items-center gap-1 sm:w-auto">
            <IconButton icon={ChevronLeft} label={tx('আগের দিন', 'Previous day')} onClick={() => go(addDays(selected, -1))} />
            <input type="date" aria-label={tx('তারিখ বাছুন', 'Choose date')} className="field w-auto min-w-0 flex-1" value={key}
              onChange={(e) => { const d = fromDateKey(e.target.value); if (d) go(d) }} />
            <IconButton icon={ChevronRight} label={tx('পরের দিন', 'Next day')} onClick={() => go(addDays(selected, 1))} />
          </div>
        }
      />
      {evening && <div className="mb-4"><Note>{tx('মাগরিব পার হয়েছে, তাই তারিখ ও রমজানের দিন পরের দিনের দেখানো হচ্ছে। আজকের আমল আগের মতোই এই ক্যালেন্ডার-তারিখে জমা হয়।', 'Maghrib has passed, so the Hijri date and Ramadan day shown are the next day’s. Today’s records are still saved under this calendar date.')}</Note></div>}
      {season && <DayStrip days={season.days} selected={key} today={todayKey} onPick={go} />}
      {locked && <div className="mb-4"><Note>{tx('এই দিনটি এখনো আসেনি। আপনি পরিকল্পনা ও নোট লিখতে এবং অভ্যাস সাজাতে পারেন; আমল লেখা যাবে দিনটি এলে।', 'This day has not arrived. You can write plans and notes and set up habits; worship can be recorded once the day comes.')}</Note></div>}
      {!day || day.date !== key ? <Loading /> : (
        <>
          <CategorySummary summary={daySummary(day)} onOpen={jump} />
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="space-y-10">
              <fieldset disabled={locked} className="min-w-0 space-y-10">
                {group('salah', tx('ফরজ নামাজ', 'Obligatory prayers'), <SalahSection day={day} />)}
                {group('fasting', tx('রোজা', 'Fasting'), <FastingSection day={day} possibleEid={!!season && ramadanDay > season.length} />)}
              </fieldset>
              {group('habits', tx('ব্যক্তিগত অভ্যাস', 'Personal habits'), <HabitsSection key={key} day={day} locked={locked} />)}
              <Section title={tx('ব্যক্তিগত নোট ও পরিকল্পনা', 'Personal notes and plan')}>
                <DayText key={`p${key}`} table="plans" date={key} label={tx('ব্যক্তিগত নোট', 'Personal note')} placeholder={tx('মনে রাখার কথা বা এই দিনের পরিকল্পনা', 'Reminders or your plan for this day')} />
              </Section>
              <fieldset disabled={locked} className="min-w-0">
                <Section title={tx('দিনশেষের ভাবনা', 'Daily reflection')}>
                  <DayText key={`j${key}`} table="journal" date={key} label={tx('ডায়েরি', 'Journal')} placeholder={tx('আজ কী মনে দাগ কাটল? কোন বিষয়ে শুকরিয়া?', 'What stayed with you today?')} />
                </Section>
              </fieldset>
            </div>
            <fieldset disabled={locked} className="min-w-0">
              {group('voluntary', tx('নফল ও অতিরিক্ত ইবাদত', 'Voluntary worship'), (
                <>
                  <NightPrayerSection day={day} />
                  <QuranSection day={day} />
                  <DhikrSection day={day} />
                  <DuaSection key={key} day={day} />
                  <DeedsSection key={key} date={key} deeds={day.deeds} />
                </>
              ))}
            </fieldset>
          </div>
        </>
      )}
    </>
  )
}
