import { useLiveQuery } from 'dexie-react-hooks'
import { Minus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Bar, Button, IconButton } from '../../components/ui/primitives'
import { newId, saveGoal } from '../../db/repo'
import { db, GOAL_METRICS, type GoalMetric } from '../../db/schema'
import { goalValue, summarise } from '../../db/stats'
import { useI18n } from '../../i18n'

const METRICS: Record<GoalMetric, [string, string, number]> = {
  fasting: ['রোজা (দিন)', 'Fasts (days)', 30], salah: ['ওয়াক্ত নামাজ', 'Prayers', 150], pages: ['কুরআনের পৃষ্ঠা', 'Quran pages', 604],
  deeds: ['ভালো কাজ', 'Good deeds', 30], manual: ['নিজে গুনব', 'Count myself', 10],
}

/** Goals with progress for the given dates. */
export function GoalList({ dates }: { dates: string[] }) {
  const { tx, num } = useI18n()
  const data = useLiveQuery(async () => ({
    goals: await db.goals.toArray(),
    records: { fasting: await db.fasting.toArray(), salah: await db.salah.toArray(), quranLog: await db.quranLog.toArray(), dailyWorship: [], goodDeeds: await db.goodDeeds.toArray() },
  }), [])
  const [title, setTitle] = useState('')
  const [metric, setMetric] = useState<GoalMetric>('pages')
  const [target, setTarget] = useState('604')
  const [editing, setEditing] = useState<string | null>(null)
  if (!data) return null
  const summary = summarise(data.records, dates)

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = Math.floor(Number(target))
    if (!(n > 0)) return
    const old = data.goals.find((g) => g.id === editing)
    void saveGoal({ id: old?.id ?? newId(), title: title.trim() || tx(METRICS[metric][0], METRICS[metric][1]), metric, target: n, manual: old?.manual ?? 0 })
    setTitle('')
    setEditing(null)
  }

  return (
    <>
      {data.goals.length === 0 && <p className="mb-3 text-muted">{tx('এখনো কোনো লক্ষ্য নেই। নিচে একটি ছোট লক্ষ্য দিয়ে শুরু করুন।', 'No goals yet. Add a small one below.')}</p>}
      <ul className="space-y-4">
        {data.goals.map((g) => {
          const value = goalValue(g, summary)
          return (
            <li key={g.id}>
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 break-words">{g.title}</span>
                <span className="text-sm text-muted">{num(value)}/{num(g.target)}</span>
                {g.metric === 'manual' && (
                  <>
                    <IconButton icon={Minus} label={`${g.title}: ${tx('কমান', 'decrease')}`} onClick={() => void saveGoal({ ...g, manual: Math.max(0, g.manual - 1) })} />
                    <IconButton icon={Plus} label={`${g.title}: ${tx('বাড়ান', 'increase')}`} onClick={() => void saveGoal({ ...g, manual: g.manual + 1 })} />
                  </>
                )}
                <IconButton icon={Pencil} label={`${tx('লক্ষ্য সম্পাদনা', 'Edit goal')}: ${g.title}`} onClick={() => { setEditing(g.id); setTitle(g.title); setMetric(g.metric); setTarget(String(g.target)) }} />
                <IconButton icon={Trash2} label={`${tx('লক্ষ্য মুছুন', 'Delete goal')}: ${g.title}`} onClick={() => void db.goals.delete(g.id)} />
              </div>
              <Bar value={value / g.target} label={g.title} />
            </li>
          )
        })}
      </ul>
      <form onSubmit={add} className="mt-5 grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
        <input autoComplete="off" className="field col-span-2" aria-label={tx('লক্ষ্যের নাম', 'Goal name')} placeholder={tx('লক্ষ্যের নাম (ঐচ্ছিক)', 'Goal name (optional)')} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        <select className="field" aria-label={tx('কী গোনা হবে', 'Measure')} value={metric} onChange={(e) => { const m = e.target.value as GoalMetric; setMetric(m); setTarget(String(METRICS[m][2])) }}>
          {GOAL_METRICS.map((m) => <option key={m} value={m}>{tx(METRICS[m][0], METRICS[m][1])}</option>)}
        </select>
        <input className="field" type="number" min={1} max={100000} aria-label={tx('লক্ষ্যমাত্রা', 'Target')} value={target} onChange={(e) => setTarget(e.target.value)} />
        <Button type="submit" variant="primary" className="col-span-2">{editing ? tx('পরিবর্তন সংরক্ষণ', 'Save changes') : tx('লক্ষ্য যোগ করুন', 'Add goal')}</Button>
        {editing && <Button variant="quiet" className="col-span-2" onClick={() => { setEditing(null); setTitle('') }}>{tx('বাতিল', 'Cancel')}</Button>}
      </form>
    </>
  )
}
