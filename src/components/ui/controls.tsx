import { motion } from 'framer-motion'
import { Check, Minus, Plus } from 'lucide-react'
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
        <span className="block">{label}</span>
        {detail && <span className="block text-xs text-muted">{detail}</span>}
      </span>
    </button>
  )
}

export function Stepper({ label, value, onChange, step = 1, max = 9999 }: { label: string; value: number; onChange: (v: number) => void; step?: number; max?: number }) {
  const { num, tx } = useI18n()
  return (
    <div role="group" aria-label={label} className="flex min-h-14 items-center justify-between gap-3">
      <span>{label}</span>
      <span className="flex items-center gap-1">
        <IconButton icon={Minus} label={`${label}: ${tx('কমান', 'decrease')}`} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - step))} />
        <output className="min-w-10 text-center font-display text-xl">{num(value)}</output>
        <IconButton icon={Plus} label={`${label}: ${tx('বাড়ান', 'increase')}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} />
      </span>
    </div>
  )
}
