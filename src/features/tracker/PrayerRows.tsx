import { setPrayer } from '../../db/repo'
import { PRAYERS, SALAH_STATES, type SalahRecord, type SalahState } from '../../db/schema'
import { cx } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { TIME_NAMES } from '../../services/prayer'

export const STATE_NAMES: Record<SalahState, [string, string]> = { onTime: ['ওয়াক্তে', 'On time'], jamaah: ['জামাতে', 'Jamaah'], qada: ['কাজা', 'Qada'] }

/** One tap records a prayer; tapping the chosen option again clears it. */
export function PrayerRows({ date, record }: { date: string; record: SalahRecord | undefined }) {
  const { tx } = useI18n()
  return (
    <ul className="divide-y divide-line">
      {PRAYERS.map((p) => (
        <li key={p} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span className="min-w-16 font-display text-lg">{tx(...TIME_NAMES[p])}</span>
          <div role="group" aria-label={tx(...TIME_NAMES[p])} className="flex gap-1.5">
            {SALAH_STATES.map((s) => {
              const on = record?.[p] === s
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => void setPrayer(date, p, on ? undefined : s)}
                  className={cx('min-h-11 min-w-[4.25rem] rounded-full border px-3 text-sm transition-colors', on ? 'border-primary bg-primary font-semibold text-on-primary' : 'border-edge hover:bg-sunken')}
                >
                  {tx(...STATE_NAMES[s])}
                </button>
              )
            })}
          </div>
        </li>
      ))}
    </ul>
  )
}
