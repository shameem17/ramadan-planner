import { useI18n } from '../../i18n'
import { READER_SIZES, usePreferences } from '../../stores/preferences'
import { Segmented } from './Segmented'

/** Arabic and Bengali reading sizes, shared with the Quran reader. */
export function ReadingSize() {
  const { tx } = useI18n()
  const { arabicSize, translationSize, update } = usePreferences()
  const names = { small: ['ছোট', 'S'], normal: ['স্বাভাবিক', 'M'], large: ['বড়', 'L'], larger: ['বড়+', 'XL'], huge: ['বড়++', 'XXL'] } as const
  const options = READER_SIZES.map((value) => ({ value, label: tx(names[value][0], names[value][1]) }))
  return (
    <details className="mb-4">
      <summary className="min-h-11 py-2 text-gold-ink">{tx('লেখার আকার', 'Text size')}</summary>
      <div className="space-y-3 py-2">
        <Segmented legend={tx('আরবির আকার', 'Arabic size')} value={arabicSize} options={options} onChange={(arabicSize) => update({ arabicSize })} />
        <Segmented legend={tx('বাংলার আকার', 'Bengali size')} value={translationSize} options={options} onChange={(translationSize) => update({ translationSize })} />
      </div>
    </details>
  )
}
