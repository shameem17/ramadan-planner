import { Pencil, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CheckRow, Counter } from '../../../components/ui/controls'
import { Button, IconButton, Section } from '../../../components/ui/primitives'
import { Segmented } from '../../../components/ui/Segmented'
import { addHabit, bumpHabit, LIMITS, removeHabit, setHabitDone, updateHabit, type HabitInput } from '../../../db/repo'
import { db, HABIT_AREAS, HABIT_KINDS, type Habit, type HabitArea, type HabitKind } from '../../../db/schema'
import { useI18n } from '../../../i18n'
import { habitDone } from '../logic'
import type { Day } from '../useDay'

const KIND_NAMES: Record<HabitKind, [string, string]> = { check: ['হ্যাঁ/না', 'Yes / no'], count: ['সংখ্যা', 'Count'] }
export const AREA_NAMES: Record<HabitArea, [string, string]> = { personal: ['ব্যক্তিগত অভ্যাস', 'Personal habit'], worship: ['নফল ইবাদত', 'Voluntary worship'] }

function HabitForm({ initial, onSubmit, onCancel }: { initial?: Habit; onSubmit: (input: HabitInput) => void; onCancel: () => void }) {
  const { tx } = useI18n()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [kind, setKind] = useState<HabitKind>(initial?.kind ?? 'check')
  const [area, setArea] = useState<HabitArea>(initial?.area ?? 'personal')
  const [target, setTarget] = useState(String(initial?.target ?? 1))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({ title: title.trim(), kind, area, ...(kind === 'count' ? { target: Math.min(LIMITS.habit, Math.max(1, Math.floor(Number(target)) || 1)) } : {}) })
  }
  const name = tx('অভ্যাস বা আমলের নাম', 'Name of habit or activity')
  return (
    <form onSubmit={submit} className="space-y-3 rounded-md border border-line bg-surface p-3">
      <input autoFocus autoComplete="off" aria-label={name} placeholder={name} maxLength={80} className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Segmented legend={tx('কোন ভাগে গোনা হবে', 'Counts under')} value={area} onChange={setArea} options={HABIT_AREAS.map((value) => ({ value, label: tx(...AREA_NAMES[value]) }))} />
      <Segmented legend={tx('কীভাবে লিখবেন', 'How to record')} value={kind} onChange={setKind} options={HABIT_KINDS.map((value) => ({ value, label: tx(...KIND_NAMES[value]) }))} />
      {kind === 'count' && <label className="block">{tx('দৈনিক লক্ষ্য', 'Daily target')}<input type="number" min={1} className="field mt-1" value={target} onChange={(e) => setTarget(e.target.value)} /></label>}
      <div className="flex gap-2">
        <Button type="submit" variant="primary">{tx('সংরক্ষণ', 'Save')}</Button>
        <Button variant="quiet" onClick={onCancel}>{tx('বাতিল', 'Cancel')}</Button>
      </div>
    </form>
  )
}

/** `locked` blocks recording (future days) but still allows creating and editing activities. */
export function HabitsSection({ day, locked }: { day: Day; locked: boolean }) {
  const { tx, num } = useI18n()
  /** A habit id, 'new', or nothing. */
  const [editing, setEditing] = useState<string | null>(null)
  const remove = (h: Habit) => {
    if (confirm(tx('অভ্যাসটি ও এর সব দিনের রেকর্ড মুছবেন?', 'Delete this activity and all its history?'))) void removeHabit(h.id)
  }
  return (
    <Section title={tx('নিজের অভ্যাস ও আমল', 'My habits and activities')}>
      {day.habits.length === 0 && <p className="text-muted">{tx('নিজের মতো অভ্যাস যোগ করুন, যেমন বই পড়া বা রাগ সংযম।', 'Add your own, such as reading or keeping patience.')}</p>}
      <ul>
        {day.habits.map((h) => {
          const log = day.habitLog.find((l) => l.habitId === h.id)
          const area = tx(...AREA_NAMES[h.area ?? 'personal'])
          if (editing === h.id) return <li key={h.id} className="py-2"><HabitForm initial={h} onCancel={() => setEditing(null)} onSubmit={(input) => { void updateHabit(h.id, input); setEditing(null) }} /></li>
          return (
            <li key={h.id} className="border-b border-line">
              <div className="flex items-center">
                <div className="min-w-0 flex-1">
                  {h.kind === 'count'
                    ? <p className="break-words py-2">{h.title}<span className="block text-xs text-muted">{area}, {tx('লক্ষ্য', 'target')} {num(h.target ?? 1)}{habitDone(h, log) && `, ${tx('পূর্ণ হয়েছে', 'reached')}`}</span></p>
                    : <CheckRow label={h.title} detail={area} disabled={locked} checked={!!log} onChange={(v) => void setHabitDone(h.id, day.date, v)} />}
                </div>
                <IconButton icon={Pencil} label={`${tx('সম্পাদনা', 'Edit')}: ${h.title}`} onClick={() => setEditing(h.id)} />
                <IconButton icon={Trash2} label={`${tx('অভ্যাস মুছুন', 'Remove habit')}: ${h.title}`} onClick={() => remove(h)} />
              </div>
              {h.kind === 'count' && (
                <fieldset disabled={locked}>
                  <Counter label={h.title} value={log?.value ?? 0} quick={(h.target ?? 1) > 1 ? [h.target!] : []} max={LIMITS.habit} onBump={(d) => void bumpHabit(h.id, day.date, d)}
                    onSet={(v) => void (v ? db.habitLog.put({ habitId: h.id, date: day.date, value: v, updatedAt: Date.now() }) : db.habitLog.delete([h.id, day.date]))} />
                </fieldset>
              )}
            </li>
          )
        })}
      </ul>
      <div className="mt-3">
        {editing === 'new'
          ? <HabitForm onCancel={() => setEditing(null)} onSubmit={(input) => { void addHabit(input); setEditing(null) }} />
          : <Button onClick={() => setEditing('new')}>{tx('নতুন অভ্যাস যোগ করুন', 'Add a habit')}</Button>}
      </div>
    </Section>
  )
}
