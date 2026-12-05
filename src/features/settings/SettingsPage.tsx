import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET } from '../../lib/date'
import { loadBasmalah } from '../../services/quran'
import { useContent } from '../../services/useContent'
import { LANGUAGES, TEXT_SIZES, THEMES, usePreferences, READER_SIZES } from '../../stores/preferences'
import { useDateSummary } from '../home/useDateSummary'
import { DataSection } from './DataSection'
import { OfflineSection } from './OfflineSection'

const offsets = Array.from({ length: MAX_HIJRI_OFFSET - MIN_HIJRI_OFFSET + 1 }, (_, i) => MIN_HIJRI_OFFSET + i)

export function SettingsPage() {
  const { t, tx, num } = useI18n()
  const { language, theme, textSize, arabicSize, hijriOffset, update } = usePreferences()
  const date = useDateSummary()
  const preview = useContent('basmalah', loadBasmalah)
  const sizeNames = { normal: tx('স্বাভাবিক', 'Normal'), large: tx('বড়', 'Large'), larger: tx('আরও বড়', 'Larger') }
  const sizes = TEXT_SIZES.map((value) => ({ value, label: sizeNames[value] }))
  const readerNames = { ...sizeNames, small: tx('ছোট', 'Small'), huge: tx('সবচেয়ে বড়', 'Largest') }
  const readerSizes = READER_SIZES.map((value) => ({ value, label: readerNames[value] }))
  const themeNames = { system: tx('ডিভাইস অনুযায়ী', 'System'), light: tx('হালকা', 'Light'), dark: tx('গাঢ়', 'Dark') }

  return (
    <>
      <PageHeader title={tx('সেটিংস', 'Settings')} />
      <div className="max-w-2xl space-y-10">
        <Section title={tx('দেখতে কেমন হবে', 'Appearance')}>
          <div className="space-y-5">
            <Segmented legend={tx('ভাষা', 'Language')} value={language} options={LANGUAGES.map((value) => ({ value, label: value === 'bn' ? 'বাংলা' : 'English' }))} onChange={(language) => update({ language })} />
            <Segmented legend={tx('থিম', 'Theme')} value={theme} options={THEMES.map((value) => ({ value, label: themeNames[value] }))} onChange={(theme) => update({ theme })} />
            <Segmented legend={tx('লেখার আকার', 'Text size')} value={textSize} options={sizes} onChange={(textSize) => update({ textSize })} />
            <Segmented legend={tx('আরবি লেখার আকার', 'Arabic size')} value={arabicSize} options={readerSizes} onChange={(arabicSize) => update({ arabicSize })} />
            {preview.data && <p lang="ar" dir="rtl" className="quran text-center">{preview.data}</p>}
          </div>
        </Section>
        <Section title={tx('ক্যালেন্ডার ও নামাজ', 'Calendar and prayer')}>
          <Segmented legend={tx('হিজরি তারিখ সমন্বয় (দিন)', 'Hijri adjustment (days)')} value={hijriOffset} options={offsets.map((value) => ({ value, label: value > 0 ? `+${num(value)}` : num(value) }))} onChange={(hijriOffset) => update({ hijriOffset })} />
          <p aria-live="polite" className="mt-2 text-muted">{date.hijri && `${tx('আজ', 'Today')}: ${date.hijri}`}</p>
          <Link to="/prayer" className={`${buttonClass()} mt-3`}>{tx('অবস্থান, হিসাব পদ্ধতি ও হিজরি ক্যালেন্ডার', 'Location, method and Islamic calendar')}</Link>
        </Section>
        <OfflineSection />
        <DataSection />
        <Section title={tx('গোপনীয়তা', 'Privacy')}>
          <p className="text-muted">{tx('কোনো অ্যাকাউন্ট, নিজস্ব সার্ভার বা ট্র্যাকিং নেই। কোন তথ্য কোথায় থাকে এবং কখন ইন্টারনেটে যোগাযোগ হয়, তা বিস্তারিত জানুন।', 'No account, no server of our own, no tracking. See what is stored where, and when the app uses the network.')}</p>
          <Link to="/privacy" className={`${buttonClass()} mt-3`}>{tx('গোপনীয়তার বিস্তারিত', 'Privacy information')}</Link>
        </Section>
        <p className="text-sm text-muted">{t.appName}</p>
      </div>
    </>
  )
}
