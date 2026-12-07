import { Minus, Plus, RotateCcw } from 'lucide-react'
import { IconButton } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { MAX_PRAYER_OFFSET, NO_OFFSETS, TIME_KEYS, TIME_NAMES } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'

/** Per-time minute adjustments, for matching a local mosque timetable. Applied everywhere times appear. */
export function OffsetsEditor() {
  const { tx, num } = useI18n()
  const { prayerOffsets, update } = usePreferences()
  const set = (key: (typeof TIME_KEYS)[number], value: number) =>
    update({ prayerOffsets: { ...prayerOffsets, [key]: Math.max(-MAX_PRAYER_OFFSET, Math.min(MAX_PRAYER_OFFSET, value)) } })
  const changed = TIME_KEYS.some((k) => prayerOffsets[k] !== 0)
  return (
    <fieldset>
      <legend className="font-semibold">{tx('মিনিট সমন্বয়', 'Minute adjustments')}</legend>
      <p className="mb-2 text-sm text-muted">{tx(`স্থানীয় মসজিদের সময়সূচির সাথে মেলাতে প্রতিটি সময় ${num(MAX_PRAYER_OFFSET)} মিনিট পর্যন্ত আগে-পরে করা যায়। এটি সব পর্দার সময়, কাউন্টডাউন ও সেহরি-ইফতারে প্রযোজ্য।`, `Shift each time by up to ${MAX_PRAYER_OFFSET} minutes to match your local mosque timetable. It applies to every time, countdown, suhoor and iftar shown.`)}</p>
      <ul className="divide-y divide-line">
        {TIME_KEYS.map((key) => {
          const v = prayerOffsets[key]
          const name = tx(...TIME_NAMES[key])
          return (
            <li key={key} className="flex items-center justify-between gap-2">
              <span>{name}</span>
              <span className="flex items-center">
                <IconButton icon={Minus} label={`${name}: ${tx('এক মিনিট কমান', 'one minute earlier')}`} disabled={v <= -MAX_PRAYER_OFFSET} onClick={() => set(key, v - 1)} />
                <output aria-label={`${name}: ${tx('সমন্বয়', 'adjustment')}`} className="w-16 text-center font-semibold tabular-nums">{v > 0 ? '+' : ''}{num(v)} {tx('মি.', 'min')}</output>
                <IconButton icon={Plus} label={`${name}: ${tx('এক মিনিট বাড়ান', 'one minute later')}`} disabled={v >= MAX_PRAYER_OFFSET} onClick={() => set(key, v + 1)} />
              </span>
            </li>
          )
        })}
      </ul>
      {changed && (
        <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-2 text-gold-ink" onClick={() => update({ prayerOffsets: NO_OFFSETS })}>
          <RotateCcw size={16} aria-hidden /> {tx('সব সমন্বয় মুছুন', 'Reset all adjustments')}
        </button>
      )}
    </fieldset>
  )
}
