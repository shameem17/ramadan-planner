import { motion } from 'framer-motion'
import { Check, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../i18n'
import { cx, IconButton } from './primitives'

export function CheckRow({ label, detail, checked, onChange, disabled }: { label: string; detail?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" aria-pressed={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex min-h-14 w-full items-center gap-4 py-2 text-left disabled:opacity-50">
      <span aria-hidden className={cx('grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors', checked ? 'border-primary bg-primary text-on-primary' : 'border-edge')}>
        {checked && (
          <motion.span initial={{ scale: 0.3 }} animate={{ scale: 1 }}><Check size={16} strokeWidth={3} /></motion.span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words">{label}</span>
        {detail && <span className="block text-xs text-muted">{detail}</span>}
      </span>
    </button>
  )
}

/** Typed entry that saves on every keystroke. Shows the stored value whenever it is not being edited. */
function NumberInput({ label, value, max, onSet }: { label: string; value: number; max: number; onSet: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      type="number" inputMode="decimal" min={0} max={max} step="any" aria-label={label}
      className="field w-20 text-center font-display text-lg"
      value={draft ?? String(value)}
      onFocus={(e) => { setDraft(String(value)); e.target.select() }}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        setDraft(e.target.value)
        const n = Number(e.target.value)
        if (Number.isFinite(n) && n >= 0) onSet(Math.min(max, n))
      }}
    />
  )
}

/**
 * A count with one-tap increments. `onBump` receives a change, not a new total, so that
 * fast repeated taps are all counted.
 */
export function Counter({ label, value, step = 1, quick = [], max, onBump, onSet }: {
  label: string; value: number; step?: number; quick?: number[]; max: number; onBump: (delta: number) => void; onSet: (v: number) => void
}) {
  const { num, tx } = useI18n()
  return (
    <div role="group" aria-label={label} className="py-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <span>{label}</span>
        <span className="flex items-center gap-1">
          <IconButton icon={Minus} label={`${label}: ${tx('কমান', 'decrease')}`} disabled={value <= 0} onClick={() => onBump(-step)} />
          <NumberInput label={label} value={value} max={max} onSet={onSet} />
          <IconButton icon={Plus} label={`${label}: ${tx('বাড়ান', 'increase')}`} disabled={value >= max} onClick={() => onBump(step)} />
        </span>
      </div>
      {quick.length > 0 && (
        <div className="mt-1 flex flex-wrap justify-end gap-2">
          {quick.map((q) => (
            <button key={q} type="button" aria-label={`${label}: +${num(q)}`} onClick={() => onBump(q)} className="min-h-11 min-w-14 rounded-full border border-edge px-3 text-sm hover:bg-sunken disabled:opacity-45">+{num(q)}</button>
          ))}
        </div>
      )}
    </div>
  )
}
