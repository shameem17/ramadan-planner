import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { CheckRow, Stepper } from '../../components/ui/controls'
import { DayText } from '../../components/ui/DayText'
import { PageHeader } from '../../components/ui/PageHeader'
import { Bar, Button, buttonClass, IconButton, Loading, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { addDeed, addHabit, patchSalah, patchWorship, removeHabit, setFasting, setHabitDone, setPages } from '../../db/repo'
import { db, FAST_STATES, type FastState } from '../../db/schema'
import { prayedCount } from '../../db/stats'
import { useI18n } from '../../i18n'
import { addDays, fromDateKey, toDateKey, toHijri } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { usePreferences } from '../../stores/preferences'
import { PrayerRows } from './PrayerRows'
import { useDay } from './useDay'

const FAST_NAMES: Record<FastState, [string, string]> = { fasted: ['রেখেছি', 'Fasted'], notFasting: ['রাখিনি', 'Not fasting'], madeUp: ['কাজা আদায়', 'Made up'] }

function AddForm({ label, onAdd }: { label: string; onAdd: (text: string) => Promise<unknown> }) {
  const { tx } = useI18n()
  const [text, setText] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    void onAdd(text.trim())
    setText('')
  }
  return (
    <form onSubmit={submit} className="mt-2 flex gap-2">
      <input aria-label={label} placeholder={label} maxLength={120} className="field min-w-0" value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit">{tx('যোগ করুন', 'Add')}</Button>
    </form>
  )
}

export function TrackerPage() {
  const { t, tx, num, date: fmt } = useI18n()
  const today = useToday()
  const offset = usePreferences((s) => s.hijriOffset)
  const navigate = useNavigate()
  const todayKey = toDateKey(today)
  const param = useParams().date
  // Invalid or future dates fall back to today: there is nothing to record there.
  const parsed = param ? fromDateKey(param) : null
  const selected = parsed && toDateKey(parsed) <= todayKey ? parsed : addDays(today, 0)
  const key = toDateKey(selected)
  const day = useDay(key)
  const hijri = toHijri(selected, offset)
  const go = (d: Date) => navigate(toDateKey(d) === todayKey ? '/tracker' : `/tracker/${toDateKey(d)}`)

  return (
    <>
      <PageHeader
        title={tx('দৈনিক আমল', 'Daily Tracker')}
        sub={`${fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' })}, ${num(hijri.day)} ${t.hijriMonths[hijri.month - 1]}`}
        actions={
          <div className="flex items-center gap-1">
            <IconButton icon={ChevronLeft} label={tx('আগের দিন', 'Previous day')} onClick={() => go(addDays(selected, -1))} />
            <input
              type="date" aria-label={tx('তারিখ বাছুন', 'Choose date')} className="field w-auto" max={todayKey} value={key}
              onChange={(e) => { const d = fromDateKey(e.target.value); if (d) go(d) }}
            />
            <IconButton icon={ChevronRight} label={tx('পরের দিন', 'Next day')} disabled={key >= todayKey} onClick={() => go(addDays(selected, 1))} />
          </div>
        }
      />
      {param && param !== key && key === todayKey && <p className="mb-4 text-muted">{tx('ভবিষ্যৎ দিনের আমল লেখা যায় না, তাই আজকের দিন দেখানো হচ্ছে।', 'Future days cannot be recorded, so today is shown.')}</p>}
      {!day || day.date !== key ? <Loading /> : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="space-y-8">
            <Section title={tx('রোজা', 'Fasting')}>
              <Segmented
                legend={tx('আজকের রোজা', 'Fast')} hideLegend value={day.fasting?.status}
                options={FAST_STATES.map((value) => ({ value, label: tx(...FAST_NAMES[value]) }))}
                onChange={(v) => void setFasting(key, v)}
              />
              {day.fasting && <Button variant="quiet" className="mt-1" onClick={() => void setFasting(key, undefined)}><X aria-hidden size={16} />{tx('মুছুন', 'Clear')}</Button>}
            </Section>

            <Section title={tx('পাঁচ ওয়াক্ত নামাজ', 'Five daily prayers')} action={<span className="text-muted">{num(prayedCount(day.salah))}/{num(5)}</span>}>
              <Bar value={prayedCount(day.salah) / 5} label={tx('আদায়কৃত নামাজ', 'Prayers recorded')} />
              <PrayerRows date={key} record={day.salah} />
              <div className="mt-3 border-t border-line pt-2">
                <Stepper label={tx('তারাবিহ (রাকাত)', 'Taraweeh (rakʻahs)')} value={day.salah?.taraweeh ?? 0} step={2} max={20} onChange={(v) => void patchSalah(key, { taraweeh: v })} />
                <CheckRow label={tx('তাহাজ্জুদ', 'Tahajjud')} checked={!!day.salah?.tahajjud} onChange={(v) => void patchSalah(key, { tahajjud: v })} />
              </div>
            </Section>

            <Section title={tx('দিনের ডায়েরি', 'Journal')}>
              <DayText key={`j${key}`} table="journal" date={key} label={tx('ডায়েরি', 'Journal')} placeholder={tx('আজ কী মনে দাগ কাটল? কোন দোয়া করলেন?', 'What stayed with you today?')} />
            </Section>
          </div>

          <div className="space-y-8">
            <Section title={tx('কুরআন', 'Quran')} action={<Link to="/quran" className={buttonClass('quiet')}>{tx('পড়তে যান', 'Open reader')}</Link>}>
              <Stepper label={tx('পড়া পৃষ্ঠা', 'Pages read')} value={day.quran?.pages ?? 0} max={604} onChange={(v) => void setPages(key, v)} />
            </Section>
            <Section title={tx('জিকির', 'Dhikr')}>
              <CheckRow label={tx('সকালের আজকার', 'Morning adhkar')} checked={!!day.worship?.morning} onChange={(v) => void patchWorship(key, { morning: v })} />
              <CheckRow label={tx('সন্ধ্যার আজকার', 'Evening adhkar')} checked={!!day.worship?.evening} onChange={(v) => void patchWorship(key, { evening: v })} />
              <Stepper label={tx('ইস্তিগফার', 'Istighfar')} value={day.worship?.istighfar ?? 0} step={10} onChange={(v) => void patchWorship(key, { istighfar: v })} />
              <Stepper label={tx('দরুদ', 'Durood')} value={day.worship?.durood ?? 0} step={10} onChange={(v) => void patchWorship(key, { durood: v })} />
            </Section>
            <Section title={tx('ভালো কাজ ও সদকা', 'Good deeds')}>
              {day.deeds.length === 0 && <p className="text-muted">{tx('আজ করা একটি ভালো কাজ লিখে রাখুন।', 'Write down one good deed from today.')}</p>}
              <ul>
                {day.deeds.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 border-b border-line">
                    <span className="min-w-0 break-words py-2">{d.text}</span>
                    <IconButton icon={Trash2} label={`${tx('মুছুন', 'Delete')}: ${d.text}`} onClick={() => void db.goodDeeds.delete(d.id)} />
                  </li>
                ))}
              </ul>
              <AddForm label={tx('যেমন: প্রতিবেশীকে ইফতার', 'e.g. Shared iftar')} onAdd={(text) => addDeed(key, text)} />
            </Section>
            <Section title={tx('আমার অভ্যাস', 'My habits')}>
              {day.habits.map((h) => (
                <div key={h.id} className="flex items-center">
                  <div className="min-w-0 flex-1"><CheckRow label={h.title} checked={day.habitDone.has(h.id)} onChange={(v) => void setHabitDone(h.id, key, v)} /></div>
                  <IconButton icon={Trash2} label={`${tx('অভ্যাস মুছুন', 'Remove habit')}: ${h.title}`} onClick={() => { if (confirm(tx('অভ্যাসটি ও এর সব দিনের রেকর্ড মুছবেন?', 'Delete this habit and all its history?'))) void removeHabit(h.id) }} />
                </div>
              ))}
              <AddForm label={tx('নতুন অভ্যাস', 'New habit')} onAdd={addHabit} />
            </Section>
          </div>
        </div>
      )}
    </>
  )
}
