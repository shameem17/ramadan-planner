import { motion } from 'framer-motion'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { useOnline } from '../../lib/useOnline'

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

type Variant = 'primary' | 'outline' | 'quiet' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  outline: 'border border-edge bg-surface hover:bg-sunken',
  quiet: 'text-gold-ink hover:bg-wash',
  danger: 'border border-danger text-danger hover:bg-sunken',
}
export const buttonClass = (variant: Variant = 'outline') =>
  cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-semibold transition-colors disabled:opacity-45', variants[variant])

export function Button({ variant, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={cx(buttonClass(variant), className)} {...props} />
}

export function IconButton({ icon: Icon, label, active, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cx('inline-grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-sunken disabled:opacity-35', active ? 'text-gold-ink' : 'text-muted', className)}
      {...props}
    >
      <Icon aria-hidden size={20} strokeWidth={1.6} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}

export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('border-t border-line pt-5', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** `page` marks a state that is the whole screen, so its title is the page heading. */
export function EmptyState({ title, children, action, page }: { title: string; children?: ReactNode; action?: ReactNode; page?: boolean }) {
  const Heading = page ? 'h1' : 'h2'
  return (
    <div className="mx-auto max-w-xl rounded-t-[7rem] rounded-b-md border border-line bg-surface px-6 pb-8 pt-16 text-center">
      <Heading className="text-xl">{title}</Heading>
      {children && <p className="mx-auto mt-2 max-w-[44ch] text-muted">{children}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function Loading() {
  const { tx } = useI18n()
  return (
    <p role="status" className="flex items-center gap-3 py-8 text-muted">
      <LoaderCircle aria-hidden size={20} className="animate-spin" />
      {tx('লোড হচ্ছে…', 'Loading…')}
    </p>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { tx } = useI18n()
  const online = useOnline()
  return (
    <div role="alert" className="rounded-md border border-line bg-surface p-5">
      <p>{message}</p>
      {!online && <p className="mt-1 text-sm text-muted">{tx('আপনি অফলাইনে আছেন। সংযোগ ফিরলে আবার চেষ্টা হবে।', 'You are offline. This retries when the connection returns.')}</p>}
      <Button className="mt-3" onClick={onRetry}>{tx('আবার চেষ্টা করুন', 'Try again')}</Button>
    </div>
  )
}

export function Bar({ value, label, onNight }: { value: number; label: string; onNight?: boolean }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className={cx('h-2 overflow-hidden rounded-full', onNight ? 'bg-white/15' : 'bg-sunken')}>
      <motion.div className={cx('h-full rounded-full', onNight ? 'bg-gold' : 'bg-primary')} initial={false} animate={{ width: `${pct}%` }} />
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-sm bg-wash px-4 py-3 text-sm">{children}</p>
}
