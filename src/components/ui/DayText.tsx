import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { saveText } from '../../db/repo'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'

/** Autosaving note for one day. Remount with `key={date}` when the date changes. */
export function DayText({ table, date, label, placeholder }: { table: 'journal' | 'plans'; date: string; label: string; placeholder: string }) {
  const { tx } = useI18n()
  const stored = useLiveQuery(async () => ({ text: (await db[table].get(date))?.text ?? '' }), [table, date])
  const [text, setText] = useState<string | null>(null)
  const loaded = useRef(false)
  useEffect(() => {
    if (stored && !loaded.current) {
      loaded.current = true
      setText(stored.text)
    }
  }, [stored])
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <textarea
        autoComplete="off"
        className="field min-h-28 resize-y"
        placeholder={placeholder}
        maxLength={5000}
        disabled={text === null}
        value={text ?? ''}
        onChange={(e) => {
          setText(e.target.value)
          void saveText(table, date, e.target.value)
        }}
      />
      <span className="mt-1 block text-xs text-muted">{tx('লেখার সাথে সাথে এই ডিভাইসে সংরক্ষিত হয়।', 'Saved on this device as you type.')}</span>
    </label>
  )
}
