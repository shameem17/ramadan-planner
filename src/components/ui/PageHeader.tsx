import { useEffect } from 'react'
import { useI18n } from '../../i18n'

export function PageHeader({ title }: { title: string }) {
  const { t } = useI18n()
  useEffect(() => {
    document.title = `${title} | ${t.appName}`
  }, [title, t.appName])
  return <h1 className="mb-6 text-3xl">{title}</h1>
}
