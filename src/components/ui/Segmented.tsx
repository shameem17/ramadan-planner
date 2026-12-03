import { motion } from 'framer-motion'
import { useId } from 'react'
import { cx } from './primitives'

interface Props<T extends string | number> {
  legend: string
  hideLegend?: boolean
  value: T | undefined
  options: ReadonlyArray<{ value: T; label: string }>
  onChange: (value: T) => void
}

/** Native radio group, so arrow keys and screen readers work without extra code. */
export function Segmented<T extends string | number>({ legend, hideLegend, value, options, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className={cx(hideLegend ? 'sr-only' : 'mb-2 font-semibold')}>{legend}</legend>
      <div className="flex max-w-full flex-wrap gap-1 rounded-md bg-sunken p-1">
        {options.map((o) => (
          <label key={o.value} className="relative flex min-h-11 min-w-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-sm px-3 text-sm has-focus-visible:outline-2 has-focus-visible:outline-gold-ink">
            <input type="radio" className="sr-only" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            {value === o.value && <motion.span layoutId={name} className="absolute inset-0 rounded-sm border border-edge bg-surface shadow-raised" />}
            <span className={cx('relative', value === o.value ? 'font-semibold' : 'text-muted')}>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
