import { LocateFixed, MapPin } from 'lucide-react'
import { useState } from 'react'
import { toast } from '../../components/ui/overlays'
import { Button, ErrorState, Loading, Note, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { deviceTimeZone } from '../../lib/timezone'
import { loadCities, searchCities } from '../../services/cities'
import { locateDevice, type LocationFailure } from '../../services/location'
import { PLACES, type Place } from '../../services/prayer'
import { useContent } from '../../services/useContent'
import { CoordinateForm } from './CoordinateForm'
import { saveLocation } from './usePrayer'

const FAILURES: Record<LocationFailure, [string, string]> = {
  denied: ['অবস্থানের অনুমতি দেওয়া হয়নি। নিচে শহর খুঁজে বাছুন, অথবা ব্রাউজারের সাইট সেটিংস থেকে অনুমতি দিন।', 'Location permission was denied. Search for your city below, or allow it in your browser’s site settings.'],
  unavailable: ['ডিভাইস অবস্থান জানাতে পারেনি। নিচে শহর বাছুন।', 'The device could not determine its position. Choose a city below.'],
  timeout: ['অবস্থান পেতে বেশি সময় লাগছে। আবার চেষ্টা করুন বা শহর বাছুন।', 'Finding your location took too long. Try again or choose a city.'],
  unsupported: ['এই ব্রাউজারে অবস্থান পাওয়া যায় না। নিচে শহর বাছুন।', 'This browser has no location service. Choose a city below.'],
  insecure: ['নিরাপদ (HTTPS) সংযোগ ছাড়া ব্রাউজার অবস্থান দেয় না। নিচে শহর বাছুন।', 'Browsers only share location over a secure (HTTPS) connection. Choose a city below.'],
}

function CitySearch({ onPick }: { onPick: (place: Place) => void }) {
  const { tx, locale } = useI18n()
  const [query, setQuery] = useState('')
  const cities = useContent('cities', loadCities)
  const results = cities.data ? searchCities(cities.data, query) : []
  const countries = new Intl.DisplayNames([locale], { type: 'region' })
  return (
    <div>
      <label className="block">
        <span className="mb-1 block font-semibold">{tx('শহর খুঁজুন (ইংরেজিতে)', 'Search for a city')}</span>
        <input id="city-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Sylhet, Jeddah, Toronto…" autoComplete="off" />
      </label>
      {query.trim().length >= 2 && (
        cities.error ? <ErrorState message={tx('শহরের তালিকা খোলা যায়নি।', 'The city list could not be loaded.')} onRetry={cities.retry} />
          : !cities.data ? <Loading />
            : results.length === 0 ? <p role="status" className="mt-2 text-sm text-muted">{tx('কোনো শহর মেলেনি। কাছের বড় শহর খুঁজুন বা স্থানাঙ্ক দিন।', 'No match. Try a larger town nearby, or enter coordinates.')}</p>
              : (
                <ul aria-label={tx('খোঁজার ফল', 'Search results')} className="mt-2 divide-y divide-line rounded-md border border-line bg-surface">
                  {results.map((c) => (
                    <li key={`${c.nameEn}${c.lat}${c.lng}`}>
                      <button type="button" className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 px-3 py-1 text-left hover:bg-sunken"
                        onClick={() => { const { country, ...place } = c; onPick({ ...place, name: PLACES.find((p) => p.nameEn === c.nameEn && p.timeZone === c.timeZone)?.name ?? c.name }); setQuery('') }}>
                        <span>{c.nameEn}, {countries.of(c.country)}</span>
                        <span className="text-xs text-muted">{c.timeZone}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )
      )}
    </div>
  )
}

export function LocationPanel({ place, isDefault }: { place: Place; isDefault: boolean }) {
  const { tx, num } = useI18n()
  const [locating, setLocating] = useState(false)
  const [failure, setFailure] = useState<LocationFailure | null>(null)
  const preset = PLACES.findIndex((p) => p.lat === place.lat && p.lng === place.lng && p.timeZone === place.timeZone)

  const pick = (next: Place) => {
    setFailure(null)
    void saveLocation(next).then(() => toast(tx('অবস্থান সংরক্ষিত হয়েছে', 'Location saved')))
  }
  const locate = async () => {
    setLocating(true)
    setFailure(null)
    const result = await locateDevice()
    setLocating(false)
    if (result.ok) pick(result.place)
    else setFailure(result.reason)
  }

  return (
    <Section title={tx('অবস্থান', 'Location')}>
      <div className="space-y-4">
        <p className="flex items-start gap-2">
          <MapPin aria-hidden size={20} className="mt-1 shrink-0 text-gold-ink" />
          <span>
            <strong>{tx(place.name, place.nameEn)}</strong>{isDefault && ` (${tx('ডিফল্ট, আপনি এখনো বাছেননি', 'default; you have not chosen one')})`}
            <span className="block text-sm text-muted">{num(+place.lat.toFixed(2))}°, {num(+place.lng.toFixed(2))}° · {place.timeZone}</span>
          </span>
        </p>
        <Button variant="primary" onClick={() => void locate()} disabled={locating}>
          <LocateFixed aria-hidden size={18} />{locating ? tx('খোঁজা হচ্ছে…', 'Locating…') : tx('আমার অবস্থান ব্যবহার করুন', 'Use my location')}
        </Button>
        <div role="alert">{failure && <Note>{tx(...FAILURES[failure])} {tx(`ততক্ষণ ${place.name}-এর সময় দেখানো হচ্ছে।`, `Times for ${place.nameEn} are shown meanwhile.`)}</Note>}</div>
        <label className="block">
          <span className="mb-1 block font-semibold">{tx('শহর', 'City')}</span>
          <select className="field" value={preset} onChange={(e) => { const p = PLACES[Number(e.target.value)]; if (p) pick(p) }}>
            {preset === -1 && <option value={-1}>{tx(place.name, place.nameEn)}</option>}
            {PLACES.map((p, i) => <option key={p.nameEn} value={i}>{tx(p.name, p.nameEn)}</option>)}
          </select>
        </label>
        <CitySearch onPick={pick} />
        <CoordinateForm key={`${place.lat},${place.lng},${place.timeZone}`} place={place} onSave={pick} />
        <p className="text-sm text-muted">
          {tx('অবস্থান শুধু এই ডিভাইসে থাকে; খোঁজা ও হিসাব ডিভাইসেই হয়। শহরের তথ্য: GeoNames (CC BY 4.0)।', 'Your location stays on this device; search and calculation happen here. City data: GeoNames (CC BY 4.0).')}
          {deviceTimeZone() !== place.timeZone && ` ${tx(`ডিভাইসের টাইমজোন ${deviceTimeZone()}; সময় দেখানো হচ্ছে ${place.timeZone} অনুযায়ী।`, `Your device is on ${deviceTimeZone()}; times are shown in ${place.timeZone}.`)}`}
        </p>
      </div>
    </Section>
  )
}
