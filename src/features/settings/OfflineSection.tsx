import { useCallback, useEffect, useState } from 'react'
import { toast } from '../../components/ui/overlays'
import { Button, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { useOnline } from '../../lib/useOnline'
import { downloadHadithPack, hadithPackStatus, removeHadithPack } from '../../pwa/offlinePack'
import { promptInstall, usePwa } from '../../pwa/register'

/** States only what has really been saved on this device. */
export function OfflineSection() {
  const { tx, num } = useI18n()
  const online = useOnline()
  const { status, install } = usePwa()
  const [pack, setPack] = useState<{ saved: number; total: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const refresh = useCallback(() => hadithPackStatus().then(setPack, () => setPack(null)), [])
  useEffect(() => {
    void refresh()
    navigator.storage?.persisted?.().then(setPersisted, () => setPersisted(null))
  }, [refresh, status])

  const run = async (task: () => Promise<void>, done: string) => {
    setBusy(true)
    try {
      await task()
      toast(done)
    } catch {
      toast(tx('সংরক্ষণ সম্পূর্ণ হয়নি। সংযোগ ও খালি জায়গা দেখুন।', 'Not everything was saved. Check your connection and free space.'))
    }
    await refresh()
    setBusy(false)
  }
  const complete = !!pack && pack.saved === pack.total

  return (
    <Section title={tx('অফলাইন ব্যবহার', 'Offline use')}>
      <p role="status" data-testid="offline-status">
        {status === 'ready' ? tx('অ্যাপটি এই ডিভাইসে সংরক্ষিত; ইন্টারনেট ছাড়াও খুলবে।', 'The app is saved on this device and opens without the internet.')
          : status === 'preparing' ? tx('অফলাইনের জন্য ফাইল সংরক্ষণ হচ্ছে…', 'Saving files for offline use…')
          : tx('এই ব্রাউজারে অফলাইন সংরক্ষণ চালু হয়নি।', 'Offline saving is not active in this browser.')}
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
        <li>{tx('সবসময় অফলাইনে (সংরক্ষণ চালু থাকলে): আমল ও দিনলিপি, নামাজের সময়, শহর খোঁজা, দোয়া, সূরা ১, ৬৭, ৯৩–১১৪, বুখারির রোজার অধ্যায়, অগ্রগতি ও রিপোর্ট।', 'Always offline (once saved): tracker and journal, prayer times, city search, duas, surahs 1, 67 and 93–114, Bukhari’s fasting chapter, progress and report.')}</li>
        <li>{tx('আজকের হাদিস, বিশ্বকোষ পড়া ও খোঁজা: নিচের বোতামে বিশ্বকোষ সংরক্ষণের পর।', 'Daily hadith, encyclopedia reading and search: after saving the encyclopedia below.')}</li>
        <li>{tx('অন্য সূরা ও হাদিস অধ্যায়: একবার খোলার পর।', 'Other surahs and hadith chapters: after you have opened them once.')}</li>
        <li>{tx('তিলাওয়াতের অডিও: অফলাইনে নেই। অ্যাপ কোনো অডিও সংরক্ষণ করে না।', 'Recitation audio: not offline. The app saves no audio.')}</li>
      </ul>
      <p className="mt-4" data-testid="pack-status">
        {tx('হাদিস বিশ্বকোষ (প্রায় ১২ MB): ', 'Hadith encyclopedia (about 12 MB): ')}
        {!pack ? tx('অবস্থা জানা যায়নি', 'status unknown') : complete ? tx('পুরোটা সংরক্ষিত', 'fully saved') : tx(`${num(pack.total)}টি ফাইলের ${num(pack.saved)}টি সংরক্ষিত`, `${pack.saved} of ${pack.total} files saved`)}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button disabled={busy || status !== 'ready' || !online || complete} onClick={() => void run(downloadHadithPack, tx('বিশ্বকোষ সংরক্ষিত হয়েছে', 'Encyclopedia saved'))}>{busy ? tx('অপেক্ষা করুন…', 'Working…') : tx('অফলাইনের জন্য সংরক্ষণ', 'Save for offline')}</Button>
        {!!pack?.saved && <Button variant="quiet" disabled={busy} onClick={() => void run(removeHadithPack, tx('সরানো হয়েছে', 'Removed'))}>{tx('সংরক্ষিত ফাইল সরান', 'Remove saved files')}</Button>}
        {install && <Button variant="primary" onClick={() => void promptInstall()}>{tx('অ্যাপ ইনস্টল করুন', 'Install app')}</Button>}
      </div>
      <p className="mt-4 text-sm text-muted">{tx('আইফোন/আইপ্যাডে: Safari-র Share মেনু থেকে “Add to Home Screen”।', 'On iPhone or iPad: use “Add to Home Screen” in Safari’s Share menu.')}</p>
      {persisted !== null && (
        <p className="mt-2 text-sm text-muted">{persisted ? tx('ব্রাউজার এই অ্যাপের তথ্য স্থায়ীভাবে রাখতে রাজি হয়েছে।', 'The browser has agreed to keep this app’s data.') : tx('জায়গা কমে গেলে ব্রাউজার এই অ্যাপের তথ্য মুছে ফেলতে পারে। নিয়মিত ব্যাকআপ রাখুন।', 'The browser may delete this app’s data if space runs low. Back up regularly.')}</p>
      )}
    </Section>
  )
}
