import type { ReactNode } from 'react'
import { cx } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'

/** Headline figures. Text only: each number belongs to one category. */
export function Figures({ items }: { items: Array<{ label: string; value: ReactNode; detail?: string }> }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="min-w-0 border-l-2 border-line pl-3">
          <dt className="text-sm text-muted">{i.label}</dt>
          <dd className="font-display text-2xl break-words">{i.value}</dd>
          {i.detail && <dd className="text-xs text-muted">{i.detail}</dd>}
        </div>
      ))}
    </dl>
  )
}

/** The same numbers as a chart, for screen readers and anyone who prefers a table. */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: Array<Array<ReactNode>> }) {
  const { tx } = useI18n()
  return (
    <details className="mt-2 text-sm">
      <summary className="min-h-11 content-center text-gold-ink">{tx('ছক আকারে দেখুন', 'Show as table')}<span className="sr-only">: {caption}</span></summary>
      <div className="max-h-80 overflow-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead><tr>{head.map((h) => <th key={h} scope="col" className="border-b border-edge py-1 pr-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>{row.map((cell, j) => (j ? <td key={j} className="border-b border-line py-1 pr-3">{cell}</td> : <th key={j} scope="row" className="border-b border-line py-1 pr-3 font-normal">{cell}</th>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

export interface Mark { key: string; label: string; className: string }

export function Legend({ marks }: { marks: Mark[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
      {marks.map((m) => <li key={m.key} className="flex items-center gap-2"><span aria-hidden className={cx('size-3.5 rounded-sm', m.className)} />{m.label}</li>)}
    </ul>
  )
}

/** One square per day. Shape and fill differ, so it reads without colour. */
export function DayCells({ label, cells, size = 'size-6' }: { label: string; cells: Array<{ key: string; title: string; className: string; text?: string }>; size?: string }) {
  return (
    <ol aria-label={label} className="flex flex-wrap gap-1">
      {cells.map((c) => (
        <li key={c.key} title={c.title} className={cx('grid place-items-center rounded-sm text-xs', size, c.className)}>
          <span aria-hidden>{c.text}</span>
          <span className="sr-only">{c.title}</span>
        </li>
      ))}
    </ol>
  )
}
