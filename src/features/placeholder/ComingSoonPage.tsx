import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { useI18n } from '../../i18n'

export type PlannedFeature = 'planner' | 'quran' | 'prayer' | 'hadith' | 'duas' | 'progress'

export function ComingSoonPage({ feature }: { feature: PlannedFeature }) {
  const { t } = useI18n()
  return (
    <>
      <PageHeader title={t.nav[feature]} />
      <div className="max-w-[60ch]">
        <p className="text-lg">{t.comingSoon.status}</p>
        <h2 className="mt-6 text-base">{t.comingSoon.planned}</h2>
        <p className="text-muted">{t.comingSoon[feature]}</p>
        <Link to="/" className="mt-6 inline-flex min-h-11 items-center text-gold-ink underline underline-offset-4">
          {t.comingSoon.back}
        </Link>
      </div>
    </>
  )
}
