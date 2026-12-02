import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { secondaryNav } from '../../app/navigation'
import { PageHeader } from '../../components/ui/PageHeader'
import { useI18n } from '../../i18n'

export function MorePage() {
  const { t } = useI18n()
  return (
    <>
      <PageHeader title={t.moreTitle} />
      <ul className="divide-y divide-line border-y border-line">
        {secondaryNav.map(({ key, path, icon: Icon }) => (
          <li key={key}>
            <Link to={path} className="flex min-h-14 items-center gap-3">
              <Icon aria-hidden size={20} strokeWidth={1.75} />
              <span className="flex-1">{t.nav[key]}</span>
              <ChevronRight aria-hidden size={18} className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
