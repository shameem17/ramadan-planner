import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { CheckRow } from '../../components/ui/controls'
import { cx, IconButton, Note, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { addDays, hijriCalendar, hijriMonthDays, MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET, toDateKey, toHijri } from '../../lib/date'
import { hijriEvent } from '../../lib/hijriEvents'
import { usePreferences } from '../../stores/preferences'
import { useHijriToday } from './useHijriToday'

const offsets = Array.from({ length: MAX_HIJRI_OFFSET - MIN_HIJRI_OFFSET + 1 }, (_, i) => MIN_HIJRI_OFFSET + i)
// 5 January 2025 was a Sunday.
const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2025, 0, 5 + i, 12))

function MonthGrid({ days, offset, todayKey, title }: { days: Date[]; offset: number; todayKey: string; title: string }) {
  const { tx, num, date } = useI18n()
  const cells: Array<Date | null> = [...Array<null>(days[0]!.getDay()).fill(null), ...days]
  while (cells.length % 7) cells.push(null)
  return (
    <table className="w-full table-fixed border-collapse text-center">
      <caption className="sr-only">{title}</caption>
      <thead>
        <tr>{weekdays.map((d) => <th key={d.getDay()} scope="col" abbr={date(d, { weekday: 'long' })} className="overflow-hidden pb-1 text-xs font-normal text-muted">{date(d, { weekday: 'narrow' })}</th>)}</tr>
      </thead>
      <tbody>
        {Array.from({ length: cells.length / 7 }, (_, row) => (
          <tr key={row}>
            {cells.slice(row * 7, row * 7 + 7).map((d, i) => {
              if (!d) return <td key={i} />
              const h = toHijri(d, offset)
              const event = hijriEvent(h.month, h.day)
              const today = toDateKey(d) === todayKey
              return (
                <td key={i} aria-current={today ? 'date' : undefined} className={cx('border border-line py-1 align-top', today && 'bg-primary text-on-primary', !today && event && 'bg-wash')}>
                  <span className="block font-display text-lg leading-tight">{num(h.day)}</span>
                  <span className="block text-xs"><span className="sr-only">, </span>{num(d.getDate())}<span className="sr-only"> {date(d, { month: 'long' })}</span></span>
                  {event && <span className="sr-only">, {tx(...event)}</span>}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function HijriCalendar() {
  const { t, tx, num, date } = useI18n()
  const { civil, offset, hijri, afterMaghrib } = useHijriToday()
  const { hijriAtMaghrib, update } = usePreferences()
  // A civil date inside the browsed month; null follows today.
  const [anchor, setAnchor] = useState<Date | null>(null)

  if (!hijri) {
    return (
      <Section title={tx('হিজরি ক্যালেন্ডার', 'Islamic calendar')}>
        <Note>{tx('এই ব্রাউজারে ইসলামিক ক্যালেন্ডার সমর্থিত নয়, তাই ভুল তারিখ না দেখিয়ে এটি বন্ধ রাখা হয়েছে। হালনাগাদ ব্রাউজার ব্যবহার করুন।', 'This browser has no Islamic calendar support, so no date is shown rather than a wrong one. Try an up-to-date browser.')}</Note>
      </Section>
    )
  }

  const days = hijriMonthDays(anchor ?? civil, offset)
  const first = days[0]!, last = days[days.length - 1]!
  const shown = toHijri(first, offset)
  const title = `${t.hijriMonths[shown.month - 1]} ${num(shown.year)}`
  const events = days.flatMap((d) => {
    const h = toHijri(d, offset)
    const event = hijriEvent(h.month, h.day)
    return event ? [{ d, day: h.day, event }] : []
  })

  return (
    <Section title={tx('হিজরি ক্যালেন্ডার', 'Islamic calendar')}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <p className="text-sm text-muted">{tx('আজকের হিজরি তারিখ', 'Current Hijri date')}</p>
          <p data-testid="hijri-today" className="font-display text-2xl">{num(hijri.day)} {t.hijriMonths[hijri.month - 1]} {num(hijri.year)} {tx('হিজরি', 'AH')}</p>
          {afterMaghrib && <p className="text-sm text-muted">{tx('মাগরিবের পর, তাই পরের দিনের তারিখ।', 'After Maghrib, so the next day’s date.')}</p>}
          <div className="mt-4 space-y-3">
            <Segmented legend={tx('চাঁদ দেখা অনুযায়ী সমন্বয় (দিন)', 'Adjust for moon sighting (days)')} value={offset} onChange={(hijriOffset) => update({ hijriOffset })}
              options={offsets.map((value) => ({ value, label: value > 0 ? `+${num(value)}` : num(value) }))} />
            <CheckRow label={tx('মাগরিবে নতুন তারিখ শুরু হোক (হোম, নামাজ, আমল ও পরিকল্পনায়)', 'Start the new date at Maghrib (Home, Prayer, Tracker and Planner)')} checked={hijriAtMaghrib} onChange={(hijriAtMaghrib) => update({ hijriAtMaghrib })} />
          </div>
          <Note>
            {hijriCalendar === 'islamic-umalqura'
              ? tx('হিসাব: ব্রাউজারের উম্মুল কুরা (সৌদি) ক্যালেন্ডার। বাংলাদেশ বা আপনার এলাকার চাঁদ দেখার ঘোষণা থেকে এক-দুই দিন আলাদা হতে পারে; উপরে সমন্বয় করুন।', 'Source: your browser’s Umm al-Qura (Saudi) calendar. It can differ by a day or two from local moon-sighting announcements; adjust above.')
              : tx('উম্মুল কুরা ক্যালেন্ডার নেই, তাই গাণিতিক ইসলামিক ক্যালেন্ডার ব্যবহার হচ্ছে। তারিখ মিলিয়ে নিন।', 'Umm al-Qura is unavailable, so the arithmetical Islamic calendar is used. Please check the date.')}
          </Note>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-1">
            <IconButton icon={ChevronLeft} label={tx('আগের মাস', 'Previous month')} onClick={() => setAnchor(addDays(first, -1))} />
            <div className="min-w-0 text-center" aria-live="polite">
              <h3 className="text-lg">{title}</h3>
              <p className="text-xs text-muted">{date(first, { day: 'numeric', month: 'short', year: 'numeric' })} – {date(last, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
            <IconButton icon={ChevronRight} label={tx('পরের মাস', 'Next month')} onClick={() => setAnchor(addDays(last, 1))} />
          </div>
          <MonthGrid days={days} offset={offset} todayKey={toDateKey(civil)} title={title} />
          <p className="mt-2 text-xs text-muted">{tx('বড় সংখ্যা হিজরি তারিখ, ছোট সংখ্যা ইংরেজি তারিখ।', 'Large figure: Hijri day. Small figure: Gregorian day.')}</p>
          {anchor && <button type="button" className="min-h-11 text-gold-ink underline underline-offset-4" onClick={() => setAnchor(null)}>{tx('চলতি মাসে ফিরুন', 'Back to this month')}</button>}
          {events.length > 0 && (
            <ul className="mt-2 text-sm">
              {events.map(({ d, day, event }) => <li key={day}><strong>{tx(...event)}</strong>: {num(day)} {t.hijriMonths[shown.month - 1]}, {date(d)} ({tx('আনুমানিক', 'estimated')})</li>)}
            </ul>
          )}
        </div>
      </div>
    </Section>
  )
}
