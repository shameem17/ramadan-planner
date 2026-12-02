import { PageHeader } from '../../components/ui/PageHeader'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { useI18n } from '../../i18n'
import { MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET } from '../../lib/date'
import { LANGUAGES, TEXT_SIZES, THEMES, usePreferences } from '../../stores/preferences'
import { useDateSummary } from '../home/useDateSummary'

const offsets = Array.from({ length: MAX_HIJRI_OFFSET - MIN_HIJRI_OFFSET + 1 }, (_, i) => MIN_HIJRI_OFFSET + i)

/** Copied unaltered from the Uthmani text in quran-json 3.1.2 (source: QuranEnc). Used as a size preview. */
const BASMALAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'

export function SettingsPage() {
  const { t, num } = useI18n()
  const { language, theme, textSize, arabicSize, hijriOffset, update } = usePreferences()
  const date = useDateSummary()
  const sizes = TEXT_SIZES.map((value) => ({ value, label: t.settings.sizes[value] }))

  return (
    <>
      <PageHeader title={t.settings.title} />
      <div className="max-w-xl divide-y divide-line">
        <SegmentedControl
          legend={t.settings.language}
          value={language}
          options={LANGUAGES.map((value) => ({ value, label: value === 'bn' ? 'বাংলা' : 'English' }))}
          onChange={(language) => update({ language })}
        />
        <SegmentedControl
          legend={t.settings.theme}
          value={theme}
          options={THEMES.map((value) => ({ value, label: t.settings.themes[value] }))}
          onChange={(theme) => update({ theme })}
        />
        <SegmentedControl legend={t.settings.textSize} value={textSize} options={sizes} onChange={(textSize) => update({ textSize })} />
        <div>
          <SegmentedControl legend={t.settings.arabicSize} value={arabicSize} options={sizes} onChange={(arabicSize) => update({ arabicSize })} />
          <p lang="ar" dir="rtl" className="arabic pb-4">{BASMALAH}</p>
        </div>
        <div>
          <SegmentedControl
            legend={t.settings.hijri}
            help={t.settings.hijriHelp}
            value={hijriOffset}
            options={offsets.map((value) => ({ value, label: value > 0 ? `+${num(value)}` : num(value) }))}
            onChange={(hijriOffset) => update({ hijriOffset })}
          />
          <p aria-live="polite" className="pb-5 text-muted">
            {date.hijri === null ? t.home.hijriError : `${t.settings.todayIs}: ${date.hijri}`}
          </p>
        </div>
        <section className="py-5">
          <h2 className="text-base">{t.settings.privacyTitle}</h2>
          <p className="mt-1 text-muted">{t.settings.privacy}</p>
        </section>
      </div>
    </>
  )
}
