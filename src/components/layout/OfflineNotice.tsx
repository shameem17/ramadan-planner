import { WifiOff } from 'lucide-react'
import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { useOnline } from '../../lib/useOnline'

export function OfflineNotice() {
  const { t, tx } = useI18n()
  const online = useOnline()
  return (
    <div role="status">
      {!online && (
        <p className="flex flex-wrap items-center gap-x-2 border-b border-line bg-surface px-5 py-2 text-sm">
          <WifiOff aria-hidden size={16} />
          <span>{t.offline} {tx('সংরক্ষিত অংশ কাজ করবে; তিলাওয়াতের অডিওর জন্য ইন্টারনেট লাগবে।', 'Saved parts keep working; recitation audio needs the internet.')}</span>
          <Link to="/settings" className="inline-flex min-h-11 items-center text-gold-ink underline underline-offset-4">{tx('কী কী সংরক্ষিত', 'What is saved')}</Link>
        </p>
      )}
    </div>
  )
}
