import { useI18n } from '../../i18n'

export function Countdown({ to, now, className }: { to: Date; now: Date; className?: string }) {
  const { num, tx } = useI18n()
  const total = Math.max(0, Math.floor((to.getTime() - now.getTime()) / 1000))
  const pad = (n: number) => (n < 10 ? num(0) + num(n) : num(n))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  return (
    <span role="timer" aria-label={`${num(h)} ${tx('ঘণ্টা', 'hours')} ${num(m)} ${tx('মিনিট বাকি', 'minutes left')}`} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {num(h)}:{pad(m)}:{pad(total % 60)}
    </span>
  )
}
