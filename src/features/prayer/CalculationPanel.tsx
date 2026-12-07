import { Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useI18n } from '../../i18n'
import { formatOffset, offsetMinutes } from '../../lib/timezone'
import { calculationParameters, TIME_KEYS, TIME_NAMES, type Place } from '../../services/prayer'
import { CALC_METHODS, usePreferences, type CalcMethod } from '../../stores/preferences'
import { METHOD_NAMES } from './methodNames'
import { OffsetsEditor } from './OffsetsEditor'

/** Method and Asr choice, followed by every input behind the shown times. */
export function CalculationPanel({ place, date }: { place: Place; date: Date }) {
  const { tx, num } = useI18n()
  const { calcMethod, madhab, hijriOffset, prayerOffsets, update } = usePreferences()
  const p = calculationParameters(date, place, calcMethod, madhab, hijriOffset, prayerOffsets)
  // The Isha interval includes the Ramadan extension of Umm al-Qura, but not the user's own adjustment.
  const ishaMinutes = p.ishaInterval + p.adjustments.isha - prayerOffsets.isha
  const signed = (n: number) => `${n > 0 ? '+' : ''}${num(n)}`
  const adjusted = TIME_KEYS.flatMap((k) => {
    const total = p.methodAdjustments[k] + p.adjustments[k]
    return total ? [`${tx(...TIME_NAMES[k])} ${signed(total)}`] : []
  })
  const rows: Array<[string, string]> = [
    [tx('ফজরের সূর্য-কোণ', 'Fajr angle'), `${num(p.fajrAngle)}°`],
    [tx('ইশা', 'Isha'), p.ishaInterval ? tx(`মাগরিবের ${num(ishaMinutes)} মিনিট পর`, `${ishaMinutes} minutes after Maghrib`) : tx(`সূর্য-কোণ ${num(p.ishaAngle)}°`, `${p.ishaAngle}° angle`)],
    [tx('মাগরিব', 'Maghrib'), p.maghribAngle ? tx(`সূর্য-কোণ ${num(p.maghribAngle)}°`, `${p.maghribAngle}° angle`) : tx('সূর্যাস্ত', 'Sunset')],
    [tx('আসরের ছায়া', 'Asr shadow'), madhab === 'hanafi' ? tx('বস্তুর দ্বিগুণ (হানাফি)', 'Twice the object (Hanafi)') : tx('বস্তুর সমান (শাফেয়ি, মালিকি, হাম্বলি)', 'Equal to the object (Shafiʻi, Maliki, Hanbali)')],
    [tx('মোট সমন্বয়', 'Total adjustments'), adjusted.length ? adjusted.join(', ') : tx('নেই', 'None')],
    [tx('উচ্চ অক্ষাংশের নিয়ম', 'High-latitude rule'), p.highLatitudeRule === 'seventhofthenight' ? tx('রাতের এক-সপ্তমাংশ', 'Seventh of the night') : tx('রাতের মধ্যভাগ', 'Middle of the night')],
    [tx('মিনিটে রূপান্তর', 'Rounding'), p.rounding === 'up' ? tx('পরের মিনিটে', 'Up to the next minute') : tx('কাছের মিনিটে', 'Nearest minute')],
    [tx('টাইমজোন', 'Timezone'), `${place.timeZone} (${formatOffset(offsetMinutes(date, place.timeZone))})`],
    [tx('স্থানাঙ্ক', 'Coordinates'), `${num(+place.lat.toFixed(4))}°, ${num(+place.lng.toFixed(4))}°`],
  ]

  return (
    <Section title={tx('হিসাব পদ্ধতি', 'Calculation settings')}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">{tx('হিসাব পদ্ধতি', 'Calculation method')}</span>
          <select className="field" value={calcMethod} onChange={(e) => update({ calcMethod: e.target.value as CalcMethod })}>
            {CALC_METHODS.map((m) => <option key={m} value={m}>{METHOD_NAMES[m]}</option>)}
          </select>
        </label>
        <Segmented legend={tx('আসরের মাযহাব', 'Asr method')} value={madhab} onChange={(madhab) => update({ madhab })} options={[{ value: 'hanafi', label: tx('হানাফি', 'Hanafi') }, { value: 'shafi', label: tx('শাফেয়ি', 'Shafiʻi') }]} />
        <OffsetsEditor />
        <dl className="divide-y divide-line text-sm">
          {rows.map(([name, value]) => (
            <div key={name} className="flex flex-wrap justify-between gap-x-4 py-2">
              <dt className="text-muted">{name}</dt>
              <dd className="min-w-0 break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted">{tx('সময় Adhan লাইব্রেরি দিয়ে এই ডিভাইসেই গণনা করা। পাহাড়, উচ্চতা বা স্থানীয় সতর্কতা-সময় ধরা হয়নি; স্থানীয় মসজিদ বা ইসলামিক ফাউন্ডেশনের সময়সূচির সাথে মিলিয়ে নিন।', 'Calculated on this device with the Adhan library. Terrain, altitude and local precautionary margins are not included; compare with your mosque’s timetable.')}</p>
      </div>
    </Section>
  )
}
