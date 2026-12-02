import { moonPath } from '../../lib/moon'

/** Decorative: the date is always given in text beside it. */
export function MoonPhase({ day, className }: { day: number; className?: string }) {
  const { d, waning } = moonPath(day, 46)
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden className={className}>
      <circle r="46" fill="#f7f5ef" fillOpacity="0.07" stroke="#d6b56d" strokeOpacity="0.4" strokeWidth="0.6" />
      <path d={d} fill="#d6b56d" transform={waning ? 'scale(-1 1)' : undefined} />
    </svg>
  )
}
