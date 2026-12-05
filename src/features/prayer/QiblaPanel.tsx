import { Navigation } from 'lucide-react'
import { Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { kaabaDistanceKm, qiblaBearing, type Place } from '../../services/prayer'

export function QiblaPanel({ place }: { place: Place }) {
  const { tx, num } = useI18n()
  const bearing = Math.round(qiblaBearing(place))
  const km = Math.round(kaabaDistanceKm(place))
  return (
    <Section title={tx('কিবলার দিক', 'Qibla direction')}>
      <div className="flex flex-wrap items-center gap-6">
        <div aria-hidden className="relative grid size-40 place-items-center rounded-full border border-edge">
          <span className="absolute top-1 text-sm text-muted">{tx('উ', 'N')}</span>
          <span className="absolute bottom-1 text-sm text-muted">{tx('দ', 'S')}</span>
          <span className="absolute right-2 text-sm text-muted">{tx('পূ', 'E')}</span>
          <span className="absolute left-2 text-sm text-muted">{tx('প', 'W')}</span>
          {/* The icon points up-right by default, hence the 45° correction. */}
          {km > 1 && <span style={{ transform: `rotate(${bearing}deg)` }}><Navigation size={56} strokeWidth={1.2} className="-rotate-45 fill-current text-gold-ink" /></span>}
        </div>
        <div className="max-w-[30ch]">
          {km > 1 ? (
            <>
              <p>{tx(`${place.name} থেকে প্রকৃত উত্তর দিক হতে ঘড়ির কাঁটার দিকে ${num(bearing)}°।`, `From ${place.nameEn}: ${bearing}° clockwise from true north.`)}</p>
              <p>{tx(`কাবা প্রায় ${num(km)} কিলোমিটার দূরে।`, `The Kaaba is about ${km} km away.`)}</p>
            </>
          ) : <p>{tx('আপনি কাবার অতি নিকটে; সরাসরি কাবার দিকে মুখ করুন।', 'You are at the Kaaba; face it directly.')}</p>}
          <p className="text-sm text-muted">{tx('এটি লাইভ কম্পাস নয়। ফোনের কম্পাস চৌম্বক উত্তর দেখাতে পারে, যা প্রকৃত উত্তর থেকে কিছুটা আলাদা।', 'This is not a live compass. A phone compass may show magnetic north, which differs from true north.')}</p>
        </div>
      </div>
    </Section>
  )
}
