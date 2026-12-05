import { Download, FileText, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ConfirmDialog, toast } from '../../components/ui/overlays'
import { Button, buttonClass, Note, Section } from '../../components/ui/primitives'
import { countRecords, createBackup, MAX_BACKUP_BYTES, parseBackup, restoreBackup, type Backup } from '../../db/backup'
import { resetAllLocalData } from '../../db/reset'
import { useI18n } from '../../i18n'
import { toDateKey } from '../../lib/date'
import { usePreferences } from '../../stores/preferences'

export function DataSection() {
  const { tx, num } = useI18n()
  const prefs = usePreferences()
  const [params] = useSearchParams()
  const file = useRef<HTMLInputElement>(null)
  const [incoming, setIncoming] = useState<Backup | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [typed, setTyped] = useState('')
  const word = tx('মুছুন', 'DELETE')

  const exportData = async () => {
    try {
      const backup = await createBackup(prefs)
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
      const a = Object.assign(document.createElement('a'), { href: url, download: `ramadan-companion-${toDateKey(new Date())}.json` })
      a.click()
      // Some browsers read the file after the click returns.
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      toast(tx('ব্যাকআপ ফাইল তৈরি হয়েছে', 'Backup file created'))
    } catch {
      toast(tx('ব্যাকআপ তৈরি করা গেল না', 'Could not create the backup'))
    }
  }
  const pickFile = async (f: File | undefined) => {
    if (!f) return
    try {
      if (f.size > MAX_BACKUP_BYTES) throw new Error('too large')
      setIncoming(parseBackup(await f.text()))
    } catch {
      toast(tx('ফাইলটি এই অ্যাপের বৈধ ব্যাকআপ নয়', 'Not a valid backup file'))
    }
    if (file.current) file.current.value = ''
  }
  const restore = async () => {
    if (!incoming) return
    setIncoming(null)
    try {
      await restoreBackup(incoming)
      prefs.update(incoming.preferences)
      toast(tx('তথ্য ফিরিয়ে আনা হয়েছে', 'Data restored'))
    } catch {
      toast(tx('ফিরিয়ে আনা গেল না। আগের তথ্য অপরিবর্তিত আছে।', 'Restore failed. Your previous data is unchanged.'))
    }
  }
  const wipe = async () => {
    setDeleting(false)
    setTyped('')
    try {
      await resetAllLocalData()
    } catch {
      toast(tx('সব মোছা যায়নি। আবার চেষ্টা করুন।', 'Not everything was deleted. Try again.'))
      return
    }
    // A reload drops what is still held in memory. Without a network or a saved app it would fail.
    if (navigator.onLine || navigator.serviceWorker?.controller) {
      location.hash = '#/settings?reset=done'
      location.reload()
    } else {
      toast(tx('সব তথ্য মুছে ফেলা হয়েছে', 'All data deleted'))
    }
  }

  return (
    <Section title={tx('আপনার তথ্য', 'Your data')}>
      {params.get('reset') === 'done' && <div role="status" className="mb-4"><Note>{tx('এই ব্রাউজার থেকে সব রেকর্ড, সেটিংস ও নামানো বিষয়বস্তু মুছে ফেলা হয়েছে। আগে নামানো ব্যাকআপ বা PDF ফাইল মোছা হয়নি।', 'All records, settings and downloaded content were deleted from this browser. Backup and PDF files you saved earlier were not deleted.')}</Note></div>}
      <p className="mb-4 text-muted">{tx('সব রেকর্ড শুধু এই ব্রাউজারে থাকে। ব্রাউজারের ডেটা মুছলে হারিয়ে যাবে, তাই মাঝে মাঝে ব্যাকআপ রাখুন। ব্যাকআপ ফাইল এনক্রিপ্ট করা নয় (অবস্থান ও দিনলিপিও থাকে), যত্নে রাখুন।', 'Records live only in this browser, so back up regularly. The backup file is not encrypted and includes your location and journal, so keep it safe.')}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => void exportData()}><Download aria-hidden size={18} />{tx('ব্যাকআপ নামান', 'Download backup')}</Button>
        <Button onClick={() => file.current?.click()}><Upload aria-hidden size={18} />{tx('ব্যাকআপ থেকে ফিরিয়ে আনুন', 'Restore from backup')}</Button>
        <input ref={file} data-testid="restore-input" type="file" accept="application/json,.json" className="hidden" onChange={(e) => void pickFile(e.target.files?.[0])} />
        <Link to="/progress/report" className={buttonClass()}><FileText aria-hidden size={18} />{tx('PDF রিপোর্ট', 'PDF report')}</Link>
        <Button variant="danger" onClick={() => setDeleting(true)}><Trash2 aria-hidden size={18} />{tx('সব তথ্য মুছুন', 'Delete all data')}</Button>
      </div>
      <ConfirmDialog open={!!incoming} title={tx('ব্যাকআপ ফিরিয়ে আনবেন?', 'Restore this backup?')} confirmLabel={tx('ফিরিয়ে আনুন', 'Restore')} onConfirm={() => void restore()} onClose={() => setIncoming(null)}>
        {incoming && tx(`ফাইলে ${num(countRecords(incoming))}টি রেকর্ড আছে। এখনকার সব তথ্য এগুলো দিয়ে বদলে যাবে।`, `The file has ${countRecords(incoming)} records. They will replace your current data.`)}
      </ConfirmDialog>
      <ConfirmDialog open={deleting} danger title={tx('সব তথ্য মুছবেন?', 'Delete everything?')} confirmLabel={tx('স্থায়ীভাবে মুছুন', 'Delete permanently')} confirmDisabled={typed.trim() !== word} onConfirm={() => void wipe()} onClose={() => { setDeleting(false); setTyped('') }}>
        <p>{tx('রোজা, নামাজ, ডায়েরি, লক্ষ্য, বুকমার্ক, অবস্থান, সেটিংস ও নামানো বিষয়বস্তু মুছে যাবে। ফেরানো যাবে না।', 'All records, bookmarks, location, settings and downloaded content are removed. This cannot be undone.')}</p>
        <label className="mt-3 block">{tx(`নিশ্চিত করতে “${word}” লিখুন`, `Type “${word}” to confirm`)}<input autoComplete="off" className="field mt-1 text-ink" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
      </ConfirmDialog>
    </Section>
  )
}
