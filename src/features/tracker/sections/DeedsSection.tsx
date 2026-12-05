import { Pencil, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, IconButton, Section } from '../../../components/ui/primitives'
import { Segmented } from '../../../components/ui/Segmented'
import { addDeed, updateDeed } from '../../../db/repo'
import { db, DEED_TYPES, type DeedType, type GoodDeed } from '../../../db/schema'
import { useI18n } from '../../../i18n'

export const DEED_NAMES: Record<DeedType, [string, string]> = { sadaqah: ['সদকা', 'Sadaqah'], deed: ['ভালো কাজ', 'Good deed'] }
// Optional shortcuts: one tap records the entry, which can then be edited.
const QUICK: Array<{ type: DeedType; text: [string, string] }> = [
  { type: 'sadaqah', text: ['দান করেছি', 'Gave charity'] },
  { type: 'deed', text: ['ইফতার করিয়েছি', 'Shared iftar'] },
  { type: 'deed', text: ['কাউকে সাহায্য করেছি', 'Helped someone'] },
]

function DeedForm({ initial, submitLabel, onSubmit, onCancel }: { initial?: GoodDeed; submitLabel: string; onSubmit: (text: string, type: DeedType) => void; onCancel?: () => void }) {
  const { tx } = useI18n()
  const [text, setText] = useState(initial?.text ?? '')
  const [type, setType] = useState<DeedType>(initial?.type ?? 'deed')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    onSubmit(text.trim(), type)
    if (!initial) setText('')
  }
  const label = tx('কী করলেন', 'What did you do')
  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <Segmented legend={tx('ধরন', 'Type')} hideLegend value={type} onChange={setType} options={DEED_TYPES.map((value) => ({ value, label: tx(...DEED_NAMES[value]) }))} />
      <div className="flex flex-wrap gap-2">
        <input autoComplete="off" aria-label={label} placeholder={label} maxLength={120} className="field min-w-0 flex-1" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">{submitLabel}</Button>
        {onCancel && <Button variant="quiet" onClick={onCancel}>{tx('বাতিল', 'Cancel')}</Button>}
      </div>
    </form>
  )
}

export function DeedsSection({ date, deeds }: { date: string; deeds: GoodDeed[] }) {
  const { tx } = useI18n()
  const [editing, setEditing] = useState<string | null>(null)
  return (
    <Section title={tx('সদকা ও ভালো কাজ', 'Sadaqah and good deeds')}>
      <div className="flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button key={q.text[1]} type="button" onClick={() => void addDeed(date, tx(...q.text), q.type)} className="min-h-11 rounded-full border border-edge px-4 text-sm hover:bg-sunken disabled:opacity-45">+ {tx(...q.text)}</button>
        ))}
      </div>
      <ul className="mt-2">
        {deeds.map((d) => (
          <li key={d.id} className="border-b border-line py-1">
            {editing === d.id ? (
              <DeedForm initial={d} submitLabel={tx('সংরক্ষণ', 'Save')} onCancel={() => setEditing(null)} onSubmit={(text, type) => { void updateDeed(d.id, { text, type }); setEditing(null) }} />
            ) : (
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 break-words">{d.text}<span className="block text-xs text-muted">{tx(...DEED_NAMES[d.type ?? 'deed'])}</span></span>
                <IconButton icon={Pencil} label={`${tx('সম্পাদনা', 'Edit')}: ${d.text}`} onClick={() => setEditing(d.id)} />
                <IconButton icon={Trash2} label={`${tx('মুছুন', 'Delete')}: ${d.text}`} onClick={() => void db.goodDeeds.delete(d.id)} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <DeedForm submitLabel={tx('যোগ করুন', 'Add')} onSubmit={(text, type) => void addDeed(date, text, type)} />
    </Section>
  )
}
