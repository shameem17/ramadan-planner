import { Link } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { NETWORK_SOURCES, PRIVACY_SECTIONS } from './content'

export function PrivacyPage() {
  const { tx } = useI18n()
  return (
    <>
      <PageHeader title={tx('গোপনীয়তা', 'Privacy')} sub={tx('আপনার রেকর্ড আপনার ডিভাইসেই থাকে।', 'Your records stay on your device.')} />
      <div className="max-w-[68ch] space-y-10">
        {PRIVACY_SECTIONS.slice(0, 2).map((s) => <Part key={s.title[1]} {...s} />)}
        <Section title={tx('কখন ইন্টারনেটে যোগাযোগ হয়', 'When the app uses the network')}>
          <p>{tx('নিচের পাঁচটি উৎস থেকে শুধু প্রকাশ্য ইসলামি বিষয়বস্তু আনা হয়। প্রতিটি উৎস আপনার আইপি ঠিকানা, ব্রাউজারের ধরন, এই অ্যাপের ওয়েব ঠিকানা (Origin) ও সময় দেখতে পারে এবং কোন অংশ চাওয়া হলো জানতে পারে। তাদের নিজস্ব গোপনীয়তা নীতি প্রযোজ্য।', 'Only public Islamic content is fetched, from the five sources below. Each can see your IP address, browser type, this app’s web address (Origin), the time, and which part you asked for. Their own privacy policies apply.')}</p>
          <ul className="mt-3 divide-y divide-line">
            {NETWORK_SOURCES.map((s) => (
              <li key={s.host} className="py-3">
                <p lang="en" className="break-all font-semibold">{s.host}</p>
                <p className="text-muted">{tx(...s.when)}</p>
                <p className="text-sm text-muted">{tx('জানতে পারে: ', 'Learns: ')}{tx(...s.sees)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-muted">{tx('হাদিস পাতার “HadeethEnc.com” লিংক চাপলে সেই ওয়েবসাইট নতুন ট্যাবে খোলে। অডিও চালালে ব্রাউজার ওই উৎসের আগে রাখা কুকি (থাকলে) পাঠাতে পারে।', 'The “HadeethEnc.com” link on hadith pages opens that website in a new tab. When playing audio, your browser may send cookies that host set earlier, if any.')}</p>
        </Section>
        {PRIVACY_SECTIONS.slice(2).map((s) => <Part key={s.title[1]} {...s} />)}
        <Link to="/settings" className={buttonClass('primary')}>{tx('সেটিংসে যান', 'Open Settings')}</Link>
      </div>
    </>
  )
}

function Part({ title, items }: (typeof PRIVACY_SECTIONS)[number]) {
  const { tx } = useI18n()
  return (
    <Section title={tx(...title)}>
      <ul className="list-disc space-y-2 pl-5">{items.map((item) => <li key={item[1]}>{tx(...item)}</li>)}</ul>
    </Section>
  )
}
