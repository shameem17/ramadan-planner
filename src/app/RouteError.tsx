import { Button } from '../components/ui/primitives'
import { useI18n } from '../i18n'
import { useOnline } from '../lib/useOnline'

/** A page that failed to render or whose code could not be loaded. Nothing is reported anywhere. */
export function RouteError() {
  const { t, tx } = useI18n()
  const online = useOnline()
  return (
    <div role="alert" className="mx-auto max-w-md p-8">
      <h1 className="text-2xl">{t.crash.title}</h1>
      <p className="mt-2 text-muted">{online ? t.crash.body : tx('এই পাতার ফাইল এখনো সংরক্ষিত হয়নি। ইন্টারনেটে যুক্ত হয়ে আবার লোড করুন। আপনার তথ্য মুছে যায়নি।', 'This page has not been saved for offline use yet. Connect and reload. Your data was not deleted.')}</p>
      <div className="mt-5 flex gap-3">
        <Button variant="primary" onClick={() => location.reload()}>{t.crash.retry}</Button>
        <a href="#/" onClick={() => setTimeout(() => location.reload())} className="inline-flex min-h-11 items-center underline underline-offset-4">{tx('আজকের পাতা', 'Today')}</a>
      </div>
    </div>
  )
}
