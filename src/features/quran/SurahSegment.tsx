import { useEffect, useRef, useState } from 'react'
import { ErrorState, Loading } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { isBundled, loadBasmalah, loadSurah, surahs, type QuranSource } from '../../services/quran'
import { useContent } from '../../services/useContent'
import { AyahItem } from './AyahItem'
import { refKey, type AyahRef } from './logic'

export interface ReaderState {
  showTranslation: boolean
  playingKey: string | null
  isPlaying: boolean
  focusKey: string | null
  bookmarks: Set<string>
  favorites: Set<string>
  lastRead?: AyahRef
  khatamActive: boolean
  onPlay: (surah: number, ayah: number) => void
  onDownload: (surah: number, ayah: number) => void
}

const SOURCES: Record<QuranSource, [string, string]> = {
  quranenc: ['অনুবাদ: ড. আবু বকর মুহাম্মাদ যাকারিয়া। আরবি ও অনুবাদের সূত্র: QuranEnc.com', 'Translation: Dr. Abu Bakr Muhammad Zakaria. Arabic and translation from QuranEnc.com'],
  alquran: ['বিকল্প উৎস: AlQuran Cloud। অনুবাদ: মুহিউদ্দীন খান', 'Fallback source: AlQuran Cloud. Translation: Muhiuddin Khan'],
  bundled: ['অফলাইন কপি (quran-json 3.1.2)। অনুবাদ: মুহিউদ্দীন খান, Tanzil.net থেকে', 'Offline copy (quran-json 3.1.2). Translation: Muhiuddin Khan, via Tanzil.net'],
}

/** Loads a surah's text only when it is near the screen: Juz 30 spans 37 surahs. */
function useNear(initial: boolean) {
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(initial)
  useEffect(() => {
    if (near || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: '600px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [near])
  return { ref, near }
}

export function SurahSegment({ id, from, to, eager, heading, state }: { id: number; from: number; to: number; eager: boolean; heading: boolean; state: ReaderState }) {
  const { tx, num } = useI18n()
  const surah = surahs[id - 1]!
  const { ref, near } = useNear(eager)
  return (
    <section ref={ref} aria-label={`${tx('সূরা', 'Surah')} ${surah.bn}`} className="min-h-40">
      {heading && (
        <h2 className="mt-8 border-b border-line pb-2 text-center text-xl">
          {tx('সূরা', 'Surah')} {surah.bn} <span className="text-sm text-muted">({num(from)}–{num(to)})</span>
        </h2>
      )}
      {near || eager ? <SegmentText id={id} from={from} to={to} state={state} /> : <p className="py-6 text-muted">{tx('স্ক্রল করলে লোড হবে', 'Loads as you scroll')}</p>}
    </section>
  )
}

function SegmentText({ id, from, to, state }: { id: number; from: number; to: number; state: ReaderState }) {
  const { tx } = useI18n()
  const surah = surahs[id - 1]!
  const content = useContent(`surah-${id}`, () => loadSurah(id))
  const basmalah = useContent('basmalah', loadBasmalah)
  const data = content.data

  // Bring a requested ayah into view once its text exists.
  const target = state.focusKey?.startsWith(`${id}:`) ? state.focusKey : null
  useEffect(() => {
    if (data && target) document.getElementById(`ayah-${target.replace(':', '-')}`)?.scrollIntoView({ block: 'start' })
  }, [data, target])

  if (content.error) {
    return (
      <ErrorState
        onRetry={content.retry}
        message={tx(
          `সূরা ${surah.bn} আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।${isBundled(id) ? '' : ' আগে খোলা সূরা এবং সূরা ১, ৬৭ ও ৯৩–১১৪ অফলাইনে পড়া যায়।'}`,
          `Could not fetch ${surah.bn}. Check your connection and try again. Previously opened surahs and surahs 1, 67, 93–114 work offline.`,
        )}
      />
    )
  }
  if (!data) return <Loading />
  // AlQuran Cloud's Uthmani edition already has the basmalah inside ayah 1.
  const showBasmalah = from === 1 && id !== 1 && id !== 9 && data.source !== 'alquran'
  return (
    <>
      {showBasmalah && basmalah.data && <p lang="ar" dir="rtl" className="quran pt-6 text-center">{basmalah.data}</p>}
      <ol>
        {data.ayahs.slice(from - 1, to).map((ayah) => {
          const key = `${id}:${ayah.n}`
          const active = state.playingKey === key
          return (
            <AyahItem key={ayah.n} surah={id} surahName={surah.bn} ayah={ayah} showTranslation={state.showTranslation}
              playing={active && state.isPlaying} highlighted={active || (!state.playingKey && state.focusKey === key)}
              bookmarked={state.bookmarks.has(key)} favorite={state.favorites.has(key)}
              lastRead={!!state.lastRead && refKey(state.lastRead) === key} khatamActive={state.khatamActive} onPlay={state.onPlay} onDownload={state.onDownload} />
          )
        })}
      </ol>
      <p className="mt-3 text-xs text-muted">
        {tx(...SOURCES[data.source])}{data.version && `, ${tx('সংস্করণ', 'version')} ${data.version}`}
      </p>
    </>
  )
}
