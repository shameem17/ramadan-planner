import { useLiveQuery } from 'dexie-react-hooks'
import { Bookmark, Copy } from 'lucide-react'
import type { ReactNode } from 'react'
import { toggleBookmark } from '../../db/repo'
import { db, type Bookmark as Mark } from '../../db/schema'
import { useI18n } from '../../i18n'
import { toast } from './overlays'
import { IconButton } from './primitives'

export const useBookmarks = (type: Mark['type']) => useLiveQuery(() => db.bookmarks.where('type').equals(type).toArray(), [type])

export function TextActions({ type, refId, saved, copyText, label, children }: { type: Mark['type']; refId: string; saved: boolean; copyText: string; label: string; children?: ReactNode }) {
  const { tx } = useI18n()
  const copy = () => navigator.clipboard.writeText(copyText).then(
    () => toast(tx('কপি হয়েছে', 'Copied')),
    () => toast(tx('কপি করা গেল না', 'Could not copy')),
  )
  return (
    <div className="-ml-2 flex items-center">
      <IconButton icon={Bookmark} active={saved} label={`${tx('বুকমার্ক', 'Bookmark')} ${label}`} onClick={() => void toggleBookmark(type, refId).then((on) => toast(on ? tx('বুকমার্ক করা হয়েছে', 'Bookmarked') : tx('বুকমার্ক সরানো হয়েছে', 'Bookmark removed')))} />
      <IconButton icon={Copy} label={`${tx('কপি', 'Copy')} ${label}`} onClick={() => void copy()} />
      {children}
    </div>
  )
}
