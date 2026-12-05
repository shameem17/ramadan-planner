import { motion } from 'framer-motion'
import { cx } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { TIME_KEYS, TIME_NAMES, type TimeKey } from '../../services/prayer'

/**
 * The day as a horizon: each prayer sits at its real clock position, the sun above the line
 * between sunrise and Maghrib. Illustrative curve, not solar altitude.
 */
export function DayArc({ times, now, next, timeZone }: { times: Record<TimeKey, Date>; now: Date; next?: TimeKey; timeZone: string }) {
  const { tx, time } = useI18n()
  const start = times.fajr.getTime() - 45 * 60_000
  const end = times.isha.getTime() + 45 * 60_000
  const x = (d: number) => ((d - start) / (end - start)) * 100
  const rise = times.sunrise.getTime()
  const set = times.maghrib.getTime()
  const y = (d: number) => {
    if (d >= rise && d <= set) return 64 - Math.sin((Math.PI * (d - rise)) / (set - rise)) * 56
    const gap = d < rise ? rise - d : d - set
    return 64 + Math.min(gap / (90 * 60_000), 1) * 20
  }
  const path = Array.from({ length: 121 }, (_, i) => {
    const d = start + ((end - start) * i) / 120
    return `${i ? 'L' : 'M'}${x(d).toFixed(2)} ${y(d).toFixed(2)}`
  }).join('')
  const here = now.getTime()
  // Polar day or night leaves times missing; the curve would be meaningless, the list is not.
  const drawable = TIME_KEYS.every((k) => !Number.isNaN(times[k].getTime()))
  return (
    <div>
      {drawable && <div aria-hidden className="relative h-32 sm:h-40">
        <svg viewBox="0 0 100 90" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <line x1="0" x2="100" y1="64" y2="64" stroke="#d6b56d" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
          <motion.path d={path} fill="none" stroke="#d6b56d" strokeWidth="1.5" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ duration: 1 }} />
        </svg>
        {TIME_KEYS.map((k) => (
          <span key={k} className={cx('absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold', k === next ? 'bg-gold' : 'bg-night')} style={{ left: `${x(times[k].getTime())}%`, top: `${(y(times[k].getTime()) / 90) * 100}%` }} />
        ))}
        {here >= start && here <= end && (
          <span className="absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_0_6px_rgb(214_181_109/.22)]" style={{ left: `${x(here)}%`, top: `${(y(here) / 90) * 100}%` }} />
        )}
      </div>}
      <dl className="mt-3 grid grid-cols-3 gap-y-3 border-t border-white/15 pt-3 text-center sm:grid-cols-6">
        {TIME_KEYS.map((k) => (
          <div key={k} aria-current={k === next || undefined} className={k === next ? 'text-gold' : undefined}>
            <dt className={cx('text-sm', k !== next && 'text-night-muted')}>{tx(...TIME_NAMES[k])}</dt>
            <dd className="font-display text-xl">{time(times[k], timeZone)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
