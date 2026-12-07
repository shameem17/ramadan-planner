import { Bookmark, CheckCheck, Copy, Download, Flag, Pause, Play, Star } from 'lucide-react'
import { memo } from 'react'
import { toast } from '../../components/ui/overlays'
import { cx, IconButton } from '../../components/ui/primitives'
import { setMeta, toggleBookmark } from '../../db/repo'
import { useI18n } from '../../i18n'
import type { Ayah } from '../../services/quran'
import { pagesThrough } from './logic'
import { saveKhatamProgress } from './useQuranData'

interface Props {
  surah: number
  surahName: string
  ayah: Ayah
  showTranslation: boolean
  playing: boolean
  highlighted: boolean
  bookmarked: boolean
  favorite: boolean
  lastRead: boolean
  khatamActive: boolean
  onPlay: (surah: number, ayah: number) => void
  onDownload: (surah: number, ayah: number) => void
}

export const AyahItem = memo(function AyahItem({ surah, surahName, ayah, showTranslation, playing, highlighted, bookmarked, favorite, lastRead, khatamActive, onPlay, onDownload }: Props) {
  const { tx, num } = useI18n()
  const key = `${surah}:${ayah.n}`
  const name = `${tx('আয়াত', 'ayah')} ${num(ayah.n)}`
  const copy = () => navigator.clipboard.writeText(`${ayah.ar}\n\n${ayah.bn}${ayah.notes ? `\n\n${ayah.notes}` : ''}\n\n(${surahName} ${key})`).then(
    () => toast(tx('কপি হয়েছে', 'Copied')),
    () => toast(tx('কপি করা গেল না', 'Could not copy')),
  )
  const toggle = (type: 'ayah' | 'favorite', added: string, removed: string) => void toggleBookmark(type, key).then((on) => toast(on ? added : removed))

  return (
    <li id={`ayah-${surah}-${ayah.n}`} data-ayah={key} aria-current={playing || undefined}
      className={cx('scroll-mt-20 border-b border-line px-1 py-7 transition-colors sm:px-4', highlighted && 'rounded-md bg-wash')}>
      <p lang="ar" dir="rtl" className="quran text-right">
        {ayah.ar}{' '}
        <span className="whitespace-nowrap font-arabic text-gold-ink" aria-label={name}>﴿{ayah.n.toLocaleString('ar-EG')}﴾</span>
      </p>
      {showTranslation && (
        <div lang="bn" className="translation mt-4 max-w-[68ch]">
          <p><span className="mr-2 text-gold-ink">{num(ayah.n)}.</span>{ayah.bn}</p>
          {ayah.notes && (
            <details className="mt-1 text-sm text-muted">
              <summary className="flex min-h-11 items-center text-gold-ink">{tx('টীকা', 'Footnotes')}</summary>
              <p className="whitespace-pre-line">{ayah.notes}</p>
            </details>
          )}
        </div>
      )}
      <div className="-ml-2 mt-2 flex flex-wrap items-center">
        <IconButton icon={playing ? Pause : Play} label={`${playing ? tx('থামান', 'Pause') : tx('শুনুন', 'Play')}: ${name}`} onClick={() => onPlay(surah, ayah.n)} />
        <IconButton icon={Download} label={`${tx('ডাউনলোড (তিলাওয়াত)', 'Download recitation')}: ${name}`} onClick={() => onDownload(surah, ayah.n)} />
        <IconButton icon={Bookmark} active={bookmarked} label={`${tx('বুকমার্ক', 'Bookmark')} ${name}`} onClick={() => toggle('ayah', tx('বুকমার্ক করা হয়েছে', 'Bookmarked'), tx('বুকমার্ক সরানো হয়েছে', 'Bookmark removed'))} />
        <IconButton icon={Star} active={favorite} label={`${tx('প্রিয়', 'Favorite')} ${name}`} onClick={() => toggle('favorite', tx('প্রিয় তালিকায় যোগ হয়েছে', 'Added to favorites'), tx('প্রিয় তালিকা থেকে সরানো হয়েছে', 'Removed from favorites'))} />
        <IconButton icon={Copy} label={`${tx('কপি', 'Copy')} ${name}`} onClick={() => void copy()} />
        <IconButton icon={Flag} active={lastRead} label={`${tx('এখানে থামলাম', 'I stopped here')}: ${num(ayah.n)}`} onClick={() => void setMeta('lastRead', { surah, ayah: ayah.n }).then(() => toast(tx('পড়ার জায়গা সংরক্ষিত', 'Place saved')))} />
        {khatamActive && (
          <IconButton icon={CheckCheck} label={`${tx('খতম: এ পর্যন্ত পড়েছি', 'Khatam: read up to here')}, ${name}`}
            onClick={() => { const pages = pagesThrough({ surah, ayah: ayah.n }); void saveKhatamProgress(pages).then(() => toast(tx(`খতমে ${num(pages)} পৃষ্ঠা সম্পন্ন`, `Khatam: ${pages} pages done`))) }} />
        )}
        {lastRead && <span className="ml-auto text-sm text-gold-ink">{tx('শেষ পড়া', 'Last read')}</span>}
      </div>
    </li>
  )
})
