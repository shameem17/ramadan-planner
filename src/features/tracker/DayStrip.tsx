import { useEffect, useRef } from 'react'
import { cx } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { toDateKey } from '../../lib/date'

/** The 30 Ramadan days in one swipeable row. */
export function DayStrip({ days, selected, today, onPick }: { days: Date[]; selected: string; today: string; onPick: (d: Date) => void }) {
  const { tx, num, date: fmt } = useI18n()
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Scroll only the strip, never the page.
    const el = row.current?.querySelector<HTMLElement>('[aria-current="date"]')
    if (el && row.current) row.current.scrollLeft = el.offsetLeft - (row.current.clientWidth - el.clientWidth) / 2
  }, [selected])
  return (
    <div ref={row} role="group" aria-label={tx('রমজানের দিন বাছুন', 'Choose a Ramadan day')} className="relative mb-4 flex gap-1.5 overflow-x-auto pb-2">
      {days.map((d, i) => {
        const key = toDateKey(d)
        return (
          <button key={key} type="button" aria-current={key === selected ? 'date' : undefined} onClick={() => onPick(d)}
            aria-label={`${tx('রমজান', 'Ramadan')} ${num(i + 1)}, ${fmt(d)}`}
            className={cx('min-h-11 min-w-11 shrink-0 rounded-full border font-display', key === selected ? 'border-primary bg-primary text-on-primary' : 'border-edge hover:bg-sunken', key === today && 'ring-2 ring-gold', key > today && key !== selected && 'opacity-60')}>
            {num(i + 1)}
          </button>
        )
      })}
    </div>
  )
}
