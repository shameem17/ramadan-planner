import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { moreNav } from '../../app/navigation'
import { PageHeader } from '../../components/ui/PageHeader'
import { useI18n } from '../../i18n'

export function MorePage() {
  const { t } = useI18n()
  return (
    <>
      <PageHeader title={t.nav.more} />
      <ul className="divide-y divide-line border-y border-line">
        {moreNav.map(({ key, path, icon: Icon }) => (
          <li key={key}>
            <Link to={path} className="flex min-h-16 items-center gap-4">
              <Icon aria-hidden size={22} strokeWidth={1.6} className="text-gold-ink" />
              <span className="flex-1 font-display text-lg">{t.nav[key]}</span>
              <ChevronRight aria-hidden size={18} className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
