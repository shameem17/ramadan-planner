import { useEffect, type ReactNode } from 'react'
import { useI18n } from '../../i18n'

export function PageHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  const { t } = useI18n()
  useEffect(() => {
    document.title = `${title} | ${t.appName}`
  }, [title, t.appName])
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {actions}
    </header>
  )
}
