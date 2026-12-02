import { Link } from 'react-router'
import { MoonPhase } from '../../components/ui/MoonPhase'
import { PageHeader } from '../../components/ui/PageHeader'
import { useI18n } from '../../i18n'
import { useDateSummary } from './useDateSummary'

export function HomePage() {
  const { t, num } = useI18n()
  const date = useDateSummary()

  return (
    <>
      <PageHeader title={t.nav.home} />
      <section className="night-panel flex flex-col-reverse items-start gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <p className="text-white/80">{date.gregorian}</p>
          {date.hijri === null ? (
            <p role="alert" className="mt-3">{t.home.hijriError}</p>
          ) : (
            <>
              <p className="mt-1 text-3xl font-semibold leading-snug sm:text-4xl">{date.hijri}</p>
              <p className="mt-4 text-lg text-gold">
                {date.status.inRamadan
                  ? t.home.ramadanDay(num(date.status.day))
                  : t.home.untilRamadan(num(date.status.daysUntil))}
              </p>
            </>
          )}
        </div>
        {date.hijri !== null && <MoonPhase day={date.hijriDay} className="size-28 shrink-0 sm:size-44" />}
      </section>

      <p className="mt-3 max-w-[60ch] text-sm text-muted">
        {t.home.hijriNote}{' '}
        <Link to="/settings" className="text-gold-ink underline underline-offset-4">{t.home.adjust}</Link>
      </p>

      <section className="mt-10 max-w-[60ch] border-t border-line pt-6">
        <h2 className="text-xl">{t.home.buildingTitle}</h2>
        <p className="mt-2 text-muted">{t.home.building}</p>
      </section>
    </>
  )
}
