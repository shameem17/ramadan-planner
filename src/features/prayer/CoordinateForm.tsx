import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { toLatinDigits } from '../../lib/text'
import { validCoordinates } from '../../services/location'
import type { Place } from '../../services/prayer'

const zones = (): string[] => (typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [])

/** Exact coordinates and timezone, also the way to correct a wrongly detected timezone. */
export function CoordinateForm({ place, onSave }: { place: Place; onSave: (place: Place) => void }) {
  const { tx } = useI18n()
  const [lat, setLat] = useState(String(place.lat))
  const [lng, setLng] = useState(String(place.lng))
  const [timeZone, setTimeZone] = useState(place.timeZone)
  const [invalid, setInvalid] = useState(false)
  // The current zone may be an alias that the browser's list leaves out.
  const options = [...new Set([place.timeZone, ...zones()])].sort()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const a = Number(toLatinDigits(lat)), b = Number(toLatinDigits(lng))
    if (!lat.trim() || !lng.trim() || !validCoordinates(a, b)) return setInvalid(true)
    setInvalid(false)
    const moved = a !== place.lat || b !== place.lng
    onSave({ ...(moved ? { name: 'নিজের দেওয়া অবস্থান', nameEn: 'Custom location' } : { name: place.name, nameEn: place.nameEn }), lat: a, lng: b, timeZone })
  }

  return (
    <details>
      <summary className="min-h-11 py-2 font-semibold">{tx('স্থানাঙ্ক ও টাইমজোন নিজে দিন', 'Enter coordinates and timezone')}</summary>
      <form onSubmit={submit} noValidate className="mt-2 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label>{tx('অক্ষাংশ', 'Latitude')}<input className="field mt-1" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} aria-invalid={invalid} /></label>
          <label>{tx('দ্রাঘিমাংশ', 'Longitude')}<input className="field mt-1" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} aria-invalid={invalid} /></label>
        </div>
        <label className="block">{tx('টাইমজোন', 'Timezone')}
          <select className="field mt-1" value={timeZone} onChange={(e) => setTimeZone(e.target.value)}>
            {options.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </label>
        {invalid && <p role="alert" className="text-danger">{tx('অক্ষাংশ −৯০ থেকে ৯০ এবং দ্রাঘিমাংশ −১৮০ থেকে ১৮০ হতে হবে।', 'Latitude must be −90 to 90 and longitude −180 to 180.')}</p>}
        <Button type="submit">{tx('সংরক্ষণ করুন', 'Save')}</Button>
      </form>
    </details>
  )
}
