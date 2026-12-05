import { useEffect, useState } from 'react'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'
import { applyUpdate, usePwa } from '../../pwa/register'
import { Button } from '../ui/primitives'

/** Storage that cannot be opened, and a waiting app update. */
export function AppNotices() {
  const { tx } = useI18n()
  const waiting = usePwa((s) => s.waiting)
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    db.open().catch(() => setBlocked(true))
  }, [])
  return (
    <div className="print:hidden">
      {blocked && <p role="alert" className="border-b border-danger bg-surface px-5 py-2 text-sm text-danger">{tx('এই ব্রাউজারে স্থানীয় স্টোরেজ খোলা যাচ্ছে না, তাই আপনার রেকর্ড সংরক্ষিত হবে না। প্রাইভেট উইন্ডো বা ব্রাউজারের সেটিংস পরীক্ষা করুন।', 'This browser’s local storage cannot be opened, so your records will not be saved. Check for a private window or blocked site data.')}</p>}
      {waiting && (
        <div role="status" className="flex flex-wrap items-center gap-3 border-b border-line bg-wash px-5 py-2 text-sm">
          <span>{tx('অ্যাপের নতুন সংস্করণ প্রস্তুত।', 'A new version of the app is ready.')}</span>
          <Button onClick={applyUpdate}>{tx('এখন হালনাগাদ করুন', 'Update now')}</Button>
        </div>
      )}
    </div>
  )
}
