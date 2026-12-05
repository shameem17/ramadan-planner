import { Link } from 'react-router'
import { buttonClass, ErrorState, Loading, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { toDateKey } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { loadHadith, loadIndex } from '../../services/hadeethenc'
import { useContent } from '../../services/useContent'
import { dailyHadith } from './logic'

export function DailyHadith() {
  const { tx } = useI18n()
  const key = toDateKey(useToday())
  const daily = useContent(`daily:${key}`, async () => {
    const item = dailyHadith((await loadIndex()).items, key)!
    return (await loadHadith([item.id]))[0]!
  })
  const h = daily.data
  return (
    <Section title={tx('আজকের হাদিস', 'Hadith of the day')}>
      {daily.error ? <ErrorState message={tx('আজকের হাদিস লোড করা যায়নি। অফলাইনে পেতে সেটিংস থেকে হাদিস বিশ্বকোষ সংরক্ষণ করুন।', 'Could not load today’s hadith. To read it offline, save the hadith encyclopedia in Settings.')} onRetry={daily.retry} />
        : !h ? <Loading /> : (
          <div className="max-w-[70ch]">
            <p lang="ar" dir="rtl" className="arabic arabic-long">{h.ar}</p>
            <p lang="bn" className="translation mt-3 whitespace-pre-line">{h.bn}</p>
            <p className="mt-2 text-sm text-muted">{h.grade} {h.takhrij} · HadeethEnc.com</p>
            <Link to={`/hadith/enc/${h.id}`} className={buttonClass('quiet')}>{tx('ব্যাখ্যাসহ পড়ুন', 'Read with explanation')}</Link>
          </div>
        )}
    </Section>
  )
}
