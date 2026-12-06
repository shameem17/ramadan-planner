import { Link } from 'react-router'
import { MoonPhase } from '../../components/ui/MoonPhase'
import { PageHeader } from '../../components/ui/PageHeader'
import { Bar, buttonClass, cx, Section } from '../../components/ui/primitives'
import { CheckRow } from '../../components/ui/controls'
import { setFasting, setPrayer } from '../../db/repo'
import { PRAYERS } from '../../db/schema'
import { prayedCount } from '../../db/stats'
import { useI18n } from '../../i18n'
import { hijriCalendar, toDateKey } from '../../lib/date'
import { civilDate } from '../../lib/timezone'
import { loadDuas } from '../duas/data'
import { DailyHadith } from '../hadith/DailyHadith'
import { surahs } from '../../services/quran'
import { TIME_NAMES } from '../../services/prayer'
import { useContent } from '../../services/useContent'
import { Countdown } from '../prayer/Countdown'
import { DayArc } from '../prayer/DayArc'
import { usePrayer } from '../prayer/usePrayer'
import { useLastRead } from '../quran/useQuranData'
import { useDay } from '../tracker/useDay'
import { useDateSummary } from './useDateSummary'

export function HomePage() {
  const { tx, num } = useI18n()
  const date = useDateSummary()
  const { now, place, civil, today, next } = usePrayer()
  // Records belong to the device's day, even when the chosen location is in another timezone.
  const key = toDateKey(now)
  const day = useDay(key)
  const lastRead = useLastRead()
  const duas = useContent('duas', loadDuas)
  const iftarDua = duas.data?.find((d) => d.id === 'iftar')
  // Between Fajr and Maghrib the fast is under way, so iftar is what matters.
  const toIftar = now >= today.fajr && now < today.maghrib
  const target = toIftar ? today.maghrib : next?.at
  const targetName = toIftar ? tx('ইফতার', 'Iftar') : next?.key === 'fajr' ? tx('সেহরি শেষ', 'Suhoor ends') : next ? tx(...TIME_NAMES[next.key]) : ''
  const surah = lastRead && surahs[lastRead.surah - 1]

  return (
    <>
      <PageHeader title={tx('আজ', 'Today')} sub={date.gregorian} />
      <section className="night overflow-hidden rounded-lg p-5 sm:p-8" aria-label={tx('আজকের সময়', "Today's times")}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {date.hijri === null ? <p role="alert">{tx('হিজরি তারিখ হিসাব করা যাচ্ছে না।', 'Hijri date unavailable.')}</p> : (
              <>
                <p className="font-display text-2xl sm:text-3xl">{date.hijri}</p>
                <p className="text-gold">{date.status.inRamadan ? tx(`রমজানের ${num(date.status.day)} তারিখ`, `Day ${date.status.day} of Ramadan`) : tx(`রমজান শুরু হতে আনুমানিক ${num(date.status.daysUntil)} দিন`, `About ${date.status.daysUntil} ${date.status.daysUntil === 1 ? 'day' : 'days'} until Ramadan`)}</p>
              </>
            )}
            {target && (
              <>
                <p className="mt-5 text-night-muted">{targetName} {tx('পর্যন্ত বাকি', 'in')}</p>
                <Countdown to={target} now={now} className="block font-display text-4xl sm:text-[3.5rem] sm:leading-tight" />
              </>
            )}
            <Link to="/prayer" className="inline-flex min-h-11 items-center text-sm text-night-muted underline underline-offset-4">{tx(place.name, place.nameEn)}, {tx('অবস্থান বদলান', 'change location')}</Link>
          </div>
          {date.hijri !== null && <MoonPhase day={date.hijriDay} className="size-20 shrink-0 sm:size-36" />}
        </div>
        <DayArc times={today} now={now} timeZone={place.timeZone} next={next && toDateKey(civilDate(next.at, place.timeZone)) === toDateKey(civil) ? next.key : undefined} />
      </section>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Section title={tx('আজকের আমল', "Today's practice")} action={<Link to="/tracker" className={buttonClass('quiet')}>{tx('সব দেখুন', 'Open tracker')}</Link>}>
          <p className="mb-2 text-muted">{tx(`নামাজ ${num(prayedCount(day?.salah))}/${num(5)}`, `Prayers ${prayedCount(day?.salah)}/5`)}</p>
          <Bar value={prayedCount(day?.salah) / 5} label={tx('আজকের নামাজ', "Today's prayers")} />
          <div role="group" aria-label={tx('নামাজ আদায় চিহ্নিত করুন', 'Mark prayers')} className="mt-3 grid grid-cols-5 gap-1.5">
            {PRAYERS.map((p) => {
              const on = !!day?.salah?.[p]
              return (
                <button key={p} type="button" aria-pressed={on} onClick={() => void setPrayer(key, p, on ? undefined : 'onTime')}
                  className={cx('min-h-16 rounded-arch border pt-1 text-sm transition-colors', on ? 'border-primary bg-primary font-semibold text-on-primary' : 'border-edge hover:bg-sunken')}>
                  {tx(...TIME_NAMES[p])}
                </button>
              )
            })}
          </div>
          <div className="mt-2 divide-y divide-line">
            <CheckRow label={tx('আজ রোজা রেখেছি', 'I am fasting today')} checked={day?.fasting?.status === 'fasted'} onChange={(v) => void setFasting(key, v ? 'fasted' : undefined)} />
          </div>
        </Section>

        <div className="space-y-10">
          <Section title={tx('কুরআন পাঠ', 'Quran reading')}>
            <p className="text-muted">{surah ? tx(`শেষ পড়েছেন: সূরা ${surah.bn}, আয়াত ${num(lastRead!.ayah)}`, `Last read: ${surah.bn} ${lastRead!.ayah}`) : tx('পড়ার জায়গা চিহ্নিত করলে এখান থেকে আবার শুরু করতে পারবেন।', 'Mark your place to resume from here.')}</p>
            <Link to={surah ? `/quran/${surah.id}?ayah=${lastRead!.ayah}` : '/quran/1'} className={cx(buttonClass('primary'), 'mt-3')}>{surah ? tx('পড়া চালিয়ে যান', 'Continue reading') : tx('সূরা আল-ফাতিহা পড়ুন', 'Read Al-Fatiha')}</Link>
          </Section>
          {iftarDua && (
            <Section title={tx('ইফতারের দোয়া', 'Iftar dua')} action={<Link to="/duas?c=suhoor-iftar" className={buttonClass('quiet')}>{tx('আরও দোয়া', 'More duas')}</Link>}>
              <p lang="ar" dir="rtl" className="arabic">{iftarDua.highlight}</p>
              <p className="text-sm text-muted">{iftarDua.source} ({iftarDua.grade})</p>
            </Section>
          )}
        </div>
      </div>
      <div className="mt-10"><DailyHadith /></div>
      <p className="mt-8 text-sm text-muted">{hijriCalendar === 'islamic-umalqura' ? tx('হিজরি তারিখ উম্মুল কুরা ক্যালেন্ডার থেকে হিসাব করা।', 'Hijri date from the Umm al-Qura calendar.')
        : tx('হিজরি তারিখ গাণিতিক ইসলামিক ক্যালেন্ডার থেকে হিসাব করা।', 'Hijri date from the arithmetical Islamic calendar.')} <Link to="/settings" className="text-gold-ink underline underline-offset-4">{tx('তারিখ ঠিক করুন', 'Adjust')}</Link></p>
    </>
  )
}
