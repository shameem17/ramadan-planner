import { useEffect, useRef } from 'react'
import { Button } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { RECITERS, type ReciterId } from '../../services/audio'
import { READER_SIZES, REPEATS, SPEEDS, usePreferences } from '../../stores/preferences'

export function ReaderSettings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tx, num } = useI18n()
  const { arabicSize, translationSize, showTranslation, reciter, speed, repeat, update } = usePreferences()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
    if (!open && ref.current?.open) ref.current.close()
  }, [open])
  const names = { small: ['ছোট', 'S'], normal: ['স্বাভাবিক', 'M'], large: ['বড়', 'L'], larger: ['বড়+', 'XL'], huge: ['বড়++', 'XXL'] } as const
  const sizes = READER_SIZES.map((value) => ({ value, label: tx(names[value][0], names[value][1]) }))
  const title = tx('পড়া ও তিলাওয়াতের সেটিংস', 'Reading and audio settings')

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto max-h-[90dvh] w-[min(32rem,calc(100%-1.5rem))] overflow-y-auto rounded-lg border border-line bg-surface p-5 text-ink shadow-overlay">
      <h2 className="mb-4 text-xl">{title}</h2>
      <div className="space-y-4">
        <Segmented legend={tx('আরবির আকার', 'Arabic size')} value={arabicSize} options={sizes} onChange={(arabicSize) => update({ arabicSize })} />
        <Segmented legend={tx('বাংলার আকার', 'Translation size')} value={translationSize} options={sizes} onChange={(translationSize) => update({ translationSize })} />
        <Segmented legend={tx('অনুবাদ', 'Translation')} value={showTranslation ? 1 : 0} onChange={(v) => update({ showTranslation: v === 1 })} options={[{ value: 1, label: tx('দেখান', 'Show') }, { value: 0, label: tx('লুকান', 'Hide') }]} />
        <label className="block font-semibold">
          {tx('ক্বারি', 'Reciter')}
          <select className="field mt-2 font-normal" value={reciter} onChange={(e) => update({ reciter: e.target.value as ReciterId })}>
            {RECITERS.map((r) => <option key={r.id} value={r.id}>{tx(r.bn, r.en)}</option>)}
          </select>
        </label>
        <Segmented legend={tx('গতি', 'Speed')} value={speed} onChange={(speed) => update({ speed })} options={SPEEDS.map((value) => ({ value, label: `${num(value)}×` }))} />
        <Segmented legend={tx('প্রতিটি আয়াত কতবার', 'Play each ayah')} value={repeat} onChange={(repeat) => update({ repeat })} options={REPEATS.map((value) => ({ value, label: value ? `${num(value)}×` : '∞' }))} />
        <p className="text-sm text-muted">{tx('বাংলা উচ্চারণ দেওয়া হয়নি: যাচাইকৃত কোনো উৎস পাওয়া যায়নি। যন্ত্রে তৈরি উচ্চারণ ভুল পড়া শেখাতে পারে।', 'No Bengali transliteration: no verified source was found, and machine-made pronunciation could teach mistakes.')}</p>
        <p className="text-sm text-muted">{tx('অডিও: Islamic Network CDN, ব্যক্তিগত ও শিক্ষামূলক ব্যবহারের জন্য; স্বত্ব ক্বারিদের। অডিও অফলাইনে সংরক্ষণ করা হয় না।', 'Audio: Islamic Network CDN, for personal and educational use; rights remain with the reciters. Audio is not saved for offline use.')}</p>
      </div>
      <div className="mt-5 flex justify-end"><Button variant="primary" onClick={onClose}>{tx('হয়েছে', 'Done')}</Button></div>
    </dialog>
  )
}
