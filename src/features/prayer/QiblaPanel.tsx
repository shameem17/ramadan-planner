import { Compass, Navigation, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, IconButton, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { isAligned, qiblaOnDevice } from '../../lib/compass'
import { kaabaDistanceKm, qiblaBearing, type Place } from '../../services/prayer'
import { usePreferences } from '../../stores/preferences'
import { useCompass } from './useCompass'

export function QiblaPanel({ place }: { place: Place }) {
  const { tx, num } = useI18n()
  const { declination, update } = usePreferences()
  const compass = useCompass()
  const trueBearing = qiblaBearing(place)
  const bearing = Math.round(trueBearing)
  const km = Math.round(kaabaDistanceKm(place))
  const live = compass.status === 'active' && compass.heading !== null
  const relative = live ? qiblaOnDevice(trueBearing, declination, compass.heading!) : null
  const aligned = relative !== null && isAligned(relative)

  // Announce only when alignment starts or stops, not on every degree.
  const [announcement, setAnnouncement] = useState('')
  const wasAligned = useRef(false)
  useEffect(() => {
    if (aligned !== wasAligned.current) {
      wasAligned.current = aligned
      setAnnouncement(aligned ? tx('আপনি কিবলার দিকে মুখ করেছেন', 'You are facing the qibla') : '')
    }
  }, [aligned, tx])

  const problem = {
    unsupported: tx('এই ডিভাইস বা ব্রাউজারে দিক-সেন্সর নেই। নিচের সংখ্যাটি ব্যবহার করে একটি কম্পাসের সাথে মিলিয়ে নিন।', 'This device or browser has no orientation sensor. Use the bearing below with a compass.'),
    denied: tx('সেন্সরের অনুমতি দেওয়া হয়নি। ব্রাউজারের সেটিংসে অনুমতি দিয়ে আবার চেষ্টা করুন।', 'Sensor permission was not granted. Allow it in the browser settings and try again.'),
    'no-north': tx('এই ডিভাইস উত্তর দিকের তথ্য দিচ্ছে না (ডেস্কটপে সাধারণত থাকে না)। নিচের সংখ্যাটি ব্যবহার করুন।', 'This device gives no north reference (desktops usually do not). Use the bearing below.'),
  }[compass.status as 'unsupported' | 'denied' | 'no-north']

  return (
    <Section title={tx('কিবলার দিক', 'Qibla direction')}>
      <div className="flex flex-wrap items-center gap-6">
        <div aria-hidden className={`relative grid size-40 shrink-0 place-items-center rounded-full border ${aligned ? 'border-2 border-ink bg-wash' : 'border-edge'}`}>
          <span className="absolute top-1 text-sm text-muted">{live ? tx('ফোনের মাথা', 'Top') : tx('উ', 'N')}</span>
          {!live && <>
            <span className="absolute bottom-1 text-sm text-muted">{tx('দ', 'S')}</span>
            <span className="absolute right-2 text-sm text-muted">{tx('পূ', 'E')}</span>
            <span className="absolute left-2 text-sm text-muted">{tx('প', 'W')}</span>
          </>}
          {/* The icon points up-right by default, hence the 45° correction. */}
          {km > 1 && (
            <span className="motion-safe:transition-transform motion-safe:duration-100" style={{ transform: `rotate(${live ? relative : bearing}deg)` }}>
              <Navigation size={56} strokeWidth={1.2} className={`-rotate-45 fill-current ${aligned ? 'text-ink' : 'text-gold-ink'}`} />
            </span>
          )}
        </div>
        <div className="max-w-[34ch]">
          {km > 1 ? (
            <>
              <p>{tx(`${place.name} থেকে প্রকৃত উত্তর দিক হতে ঘড়ির কাঁটার দিকে ${num(bearing)}°।`, `From ${place.nameEn}: ${bearing}° clockwise from true north.`)}</p>
              <p>{tx(`কাবা প্রায় ${num(km)} কিলোমিটার দূরে।`, `The Kaaba is about ${km} km away.`)}</p>
              {live && <p className="font-semibold">{aligned ? tx('সঠিক দিকে আছেন', 'Aligned with the qibla') : tx('তীর যেদিকে দেখায় সেদিকে ঘুরুন', 'Turn towards the arrow')}</p>}
              <div className="mt-2">
                {live || compass.status === 'starting'
                  ? <Button variant="outline" onClick={compass.stop}>{tx('কম্পাস বন্ধ', 'Stop compass')}</Button>
                  : <Button variant="primary" onClick={() => void compass.start()}><Compass aria-hidden size={18} />{tx('লাইভ কম্পাস চালু করুন', 'Start live compass')}</Button>}
              </div>
              {problem && <p role="alert" className="mt-2 text-sm text-danger">{problem}</p>}
            </>
          ) : <p>{tx('আপনি কাবার অতি নিকটে; সরাসরি কাবার দিকে মুখ করুন।', 'You are at the Kaaba; face it directly.')}</p>}
        </div>
      </div>
      <p role="status" className="sr-only">{announcement}</p>

      {km > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="max-w-[44ch] text-sm text-muted">{tx('ফোনের সেন্সর চৌম্বক উত্তর মাপে, কিবলার হিসাব প্রকৃত উত্তর থেকে। তাই স্থানীয় চৌম্বক বিচ্যুতি (পূর্বে ধনাত্মক) দিলে কম্পাস আরও ঠিক হয়। ঢাকায় এটি প্রায় ০°-র কাছাকাছি; অন্য শহরে আপনার এলাকার মান খুঁজে নিন। ডিফল্ট ০°।', 'The phone sensor reads magnetic north while the qibla is calculated from true north, so enter your local magnetic declination (east positive) for a more accurate compass. In Dhaka it is close to 0°; elsewhere look up your area. Default 0°.')}</p>
          <span className="flex items-center">
            <IconButton icon={Minus} label={tx('বিচ্যুতি এক ডিগ্রি কমান', 'Decrease declination by one degree')} disabled={declination <= -40} onClick={() => update({ declination: declination - 1 })} />
            <output aria-label={tx('চৌম্বক বিচ্যুতি', 'Magnetic declination')} className="w-14 text-center font-semibold tabular-nums">{declination > 0 ? '+' : ''}{num(declination)}°</output>
            <IconButton icon={Plus} label={tx('বিচ্যুতি এক ডিগ্রি বাড়ান', 'Increase declination by one degree')} disabled={declination >= 40} onClick={() => update({ declination: declination + 1 })} />
          </span>
        </div>
      )}
      <p className="mt-3 text-sm text-muted">{tx('কম্পাস সবচেয়ে ভালো কাজ করে ফোন সমতলভাবে ধরলে; ধাতব বস্তু, চুম্বক বা কভার থেকে দূরে রাখুন এবং প্রয়োজনে ফোনটি ৮-এর মতো ঘুরিয়ে ক্যালিব্রেট করুন। কম্পাসের ফলাফলকে নিশ্চিত দিক ভাববেন না; সম্ভব হলে মসজিদের মিহরাব বা পরিচিত দিকের সাথে মিলিয়ে নিন। সেন্সরের তথ্য ডিভাইস ছাড়ে না এবং সংরক্ষিত হয় না। কম্পাসের জন্য নিরাপদ সংযোগ (HTTPS) লাগে।', 'Hold the phone flat, away from metal, magnets and cases, and calibrate by moving it in a figure of eight if needed. Treat the compass as a guide, not proof; check against a mosque mihrab or a known direction when you can. Sensor data stays on the device and is not stored. The compass needs a secure (HTTPS) connection.')}</p>
    </Section>
  )
}
