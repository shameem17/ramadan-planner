import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'
import { create } from 'zustand'
import { useI18n } from '../../i18n'
import { Button } from './primitives'

const useToast = create<{ message: string; id: number }>(() => ({ message: '', id: 0 }))
export const toast = (message: string) => useToast.setState((s) => ({ message, id: s.id + 1 }))

export function Toaster() {
  const { message, id } = useToast()
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => useToast.setState({ message: '' }), 2600)
    return () => window.clearTimeout(timer)
  }, [message, id])
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 md:bottom-8">
      <AnimatePresence>
        {message && (
          <motion.p key={id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="night rounded-full px-5 py-2 shadow-overlay">
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Native modal dialog: focus is trapped and Escape closes it. */
export function ConfirmDialog({ open, title, children, confirmLabel, danger, confirmDisabled, onConfirm, onClose }: {
  open: boolean; title: string; children: ReactNode; confirmLabel: string; danger?: boolean; confirmDisabled?: boolean; onConfirm: () => void; onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { tx } = useI18n()
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
    if (!open && ref.current?.open) ref.current.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-line bg-surface p-6 text-ink shadow-overlay">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-2 text-muted">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>{tx('বাতিল', 'Cancel')}</Button>
        <Button variant={danger ? 'danger' : 'primary'} disabled={confirmDisabled} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  )
}
