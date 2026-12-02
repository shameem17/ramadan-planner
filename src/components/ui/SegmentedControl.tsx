import { useId } from 'react'

interface Props<T extends string | number> {
  legend: string
  help?: string
  value: T
  options: ReadonlyArray<{ value: T; label: string }>
  onChange: (value: T) => void
}

/** Native radio group, so arrow keys and screen readers work without extra code. */
export function SegmentedControl<T extends string | number>({ legend, help, value, options, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset className="py-5">
      <legend className="float-left mb-2 w-full font-semibold">{legend}</legend>
      {help && <p className="clear-left mb-2 text-sm text-muted">{help}</p>}
      <div className="clear-left flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-11 min-w-14 cursor-pointer items-center justify-center rounded border border-line bg-surface px-4 has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-ink"
          >
            <input type="radio" className="sr-only" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
