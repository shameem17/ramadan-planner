import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog, toast } from '../../components/ui/overlays'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, buttonClass, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { countRecords, createBackup, deleteAllData, parseBackup, restoreBackup, type Backup } from '../../db/backup'
import { useI18n } from '../../i18n'
import { MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET, toDateKey } from '../../lib/date'
import { clearContentCache } from '../../services/content'
import { loadBasmalah } from '../../services/quran'
import { useContent } from '../../services/useContent'
import { defaultPreferences, LANGUAGES, TEXT_SIZES, THEMES, usePreferences, READER_SIZES } from '../../stores/preferences'
import { useDateSummary } from '../home/useDateSummary'

const offsets = Array.from({ length: MAX_HIJRI_OFFSET - MIN_HIJRI_OFFSET + 1 }, (_, i) => MIN_HIJRI_OFFSET + i)

export function SettingsPage() {
  const { t, tx, num } = useI18n()
  const prefs = usePreferences()
  const { language, theme, textSize, arabicSize, hijriOffset, update } = prefs
  const date = useDateSummary()
  const preview = useContent('basmalah', loadBasmalah)
  const file = useRef<HTMLInputElement>(null)
  const [incoming, setIncoming] = useState<Backup | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [typed, setTyped] = useState('')
  const sizeNames = { normal: tx('স্বাভাবিক', 'Normal'), large: tx('বড়', 'Large'), larger: tx('আরও বড়', 'Larger') }
  const sizes = TEXT_SIZES.map((value) => ({ value, label: sizeNames[value] }))
  const readerNames = { ...sizeNames, small: tx('ছোট', 'Small'), huge: tx('সবচেয়ে বড়', 'Largest') }
  const readerSizes = READER_SIZES.map((value) => ({ value, label: readerNames[value] }))
  const themeNames = { system: tx('ডিভাইস অনুযায়ী', 'System'), light: tx('হালকা', 'Light'), dark: tx('গাঢ়', 'Dark') }
  const word = tx('মুছুন', 'DELETE')

  const exportData = async () => {
    const backup = await createBackup(prefs)
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `ramadan-companion-${toDateKey(new Date())}.json` })
    a.click()
    URL.revokeObjectURL(url)
    toast(tx('ব্যাকআপ ফাইল তৈরি হয়েছে', 'Backup file created'))
  }
  const pickFile = async (f: File | undefined) => {
    if (!f) return
    try {
      if (f.size > 10_000_000) throw new Error('too large')
      setIncoming(parseBackup(await f.text()))
    } catch {
      toast(tx('ফাইলটি এই অ্যাপের বৈধ ব্যাকআপ নয়', 'Not a valid backup file'))
    }
    if (file.current) file.current.value = ''
  }
  const restore = async () => {
    if (!incoming) return
    await restoreBackup(incoming)
    update(incoming.preferences)
    setIncoming(null)
    toast(tx('তথ্য ফিরিয়ে আনা হয়েছে', 'Data restored'))
  }
  const wipe = async () => {
    await deleteAllData()
    await clearContentCache()
    update(defaultPreferences)
    setDeleting(false)
    setTyped('')
    toast(tx('সব তথ্য মুছে ফেলা হয়েছে', 'All data deleted'))
  }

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
        <Section title={tx('আপনার তথ্য', 'Your data')}>
          <p className="mb-4 text-muted">{tx('সব রেকর্ড শুধু এই ব্রাউজারে থাকে। ব্রাউজারের ডেটা মুছলে হারিয়ে যাবে, তাই মাঝে মাঝে ব্যাকআপ রাখুন। ব্যাকআপ ফাইল এনক্রিপ্ট করা নয়, যত্নে রাখুন।', 'Records live only in this browser. Back up regularly. The backup file is not encrypted, so keep it safe.')}</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => void exportData()}><Download aria-hidden size={18} />{tx('ব্যাকআপ নামান', 'Download backup')}</Button>
            <Button onClick={() => file.current?.click()}><Upload aria-hidden size={18} />{tx('ব্যাকআপ থেকে ফিরিয়ে আনুন', 'Restore from backup')}</Button>
            <input ref={file} data-testid="restore-input" type="file" accept="application/json,.json" className="hidden" onChange={(e) => void pickFile(e.target.files?.[0])} />
            <Button variant="danger" onClick={() => setDeleting(true)}><Trash2 aria-hidden size={18} />{tx('সব তথ্য মুছুন', 'Delete all data')}</Button>
          </div>
        </Section>
        <Section title={tx('গোপনীয়তা', 'Privacy')}>
          <p className="text-muted">{tx('কোনো অ্যাকাউন্ট, সার্ভার বা ট্র্যাকিং নেই। কুরআন, হাদিস বা তিলাওয়াত আনার সময় সেই উৎস আপনার আইপি ঠিকানার মতো সাধারণ নেটওয়ার্ক তথ্য দেখতে পায়; আপনার কোনো রেকর্ড পাঠানো হয় না।', 'No account, server or tracking. When fetching Quran, hadith or audio, those sources see ordinary network data such as your IP address; none of your records are sent.')}</p>
        </Section>
        <p className="text-sm text-muted">{t.appName}</p>
      </div>
      <ConfirmDialog open={!!incoming} title={tx('ব্যাকআপ ফিরিয়ে আনবেন?', 'Restore this backup?')} confirmLabel={tx('ফিরিয়ে আনুন', 'Restore')} onConfirm={() => void restore()} onClose={() => setIncoming(null)}>
        {incoming && tx(`ফাইলে ${num(countRecords(incoming))}টি রেকর্ড আছে। এখনকার সব তথ্য এগুলো দিয়ে বদলে যাবে।`, `The file has ${countRecords(incoming)} records. They will replace your current data.`)}
      </ConfirmDialog>
      <ConfirmDialog open={deleting} danger title={tx('সব তথ্য মুছবেন?', 'Delete everything?')} confirmLabel={tx('স্থায়ীভাবে মুছুন', 'Delete permanently')} confirmDisabled={typed.trim() !== word} onConfirm={() => void wipe()} onClose={() => { setDeleting(false); setTyped('') }}>
        <p>{tx('রোজা, নামাজ, ডায়েরি, লক্ষ্য, বুকমার্ক ও সেটিংস মুছে যাবে। ফেরানো যাবে না।', 'All records and settings are removed. This cannot be undone.')}</p>
        <label className="mt-3 block">{tx(`নিশ্চিত করতে “${word}” লিখুন`, `Type “${word}” to confirm`)}<input className="field mt-1 text-ink" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
      </ConfirmDialog>
    </>
  )
}
