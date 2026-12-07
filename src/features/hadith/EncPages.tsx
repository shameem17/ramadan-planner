import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { ReadingSize } from '../../components/ui/ReadingSize'
import { Button, buttonClass, EmptyState, ErrorState, Loading } from '../../components/ui/primitives'
import { useBookmarks } from '../../components/ui/TextActions'
import { useI18n } from '../../i18n'
import { loadAllHadith, loadHadith, loadIndex } from '../../services/hadeethenc'
import { useContent } from '../../services/useContent'
import { BookSearch } from './BookSearch'
import { inCategory, prepare, search } from './logic'
import { Back, EncReading, EncRow, Row } from './parts'

const PAGE = 20

function useIndex() {
  return useContent('enc-index', loadIndex)
}

function LoadFailure({ onRetry, untitled }: { onRetry: () => void; untitled?: boolean }) {
  const { tx } = useI18n()
  return <>{!untitled && <PageHeader title={tx('হাদিস', 'Hadith')} />}<ErrorState message={tx('হাদিস লোড করা যায়নি। আবার চেষ্টা করুন। অফলাইনে পেতে সেটিংস থেকে হাদিস বিশ্বকোষ সংরক্ষণ করুন।', 'Could not load hadith. Try again. To read offline, save the hadith encyclopedia in Settings.')} onRetry={onRetry} /></>
}

/** Chapter browser: `?c=<id>` shows its sub-chapters and every hadith under it. */
export function EncBrowsePage() {
  const { tx, num } = useI18n()
  const [params] = useSearchParams()
  const id = Number(params.get('c')) || 0
  const index = useIndex()
  const [shown, setShown] = useState({ id, limit: PAGE })
  const limit = shown.id === id ? shown.limit : PAGE
  if (index.error) return <LoadFailure onRetry={index.retry} />
  if (!index.data) return <Loading />
  const { categories, items, info } = index.data
  const current = categories.find((c) => c.id === id)
  const children = categories.filter((c) => c.parent === (current?.id ?? 0))
  const list = current ? inCategory(items, categories, current.id) : []

  return (
    <>
      <Back to={current?.parent ? `/hadith/enc?c=${current.parent}` : current ? '/hadith/enc' : '/hadith'} label={tx('পেছনে', 'Back')} />
      <PageHeader title={current?.title ?? tx('হাদিস বিশ্বকোষ', 'Hadith Encyclopedia')} sub={tx(`HadeethEnc.com বাংলা, ${num(current ? list.length : items.length)}টি হাদিস`, `HadeethEnc.com Bengali, ${current ? list.length : items.length} hadith`)} />
      {children.length > 0 && (
        <ul className="mb-8 divide-y divide-line">
          {children.map((c) => <Row key={c.id} to={`/hadith/enc?c=${c.id}`} title={c.title} lang="bn" detail={tx(`${num(inCategory(items, categories, c.id).length)}টি হাদিস`, `${inCategory(items, categories, c.id).length} hadith`)} />)}
        </ul>
      )}
      {current && (
        <>
          <h2 className="border-t border-line pt-5 text-xl">{tx('হাদিসসমূহ', 'Hadith')}</h2>
          <ul className="divide-y divide-line">{list.slice(0, limit).map((i) => <EncRow key={i.id} item={i} />)}</ul>
          {list.length > limit && <Button onClick={() => setShown({ id, limit: limit + PAGE })}>{tx('আরও দেখুন', 'Show more')}</Button>}
        </>
      )}
      {!current && (
        <details className="text-sm text-muted">
          <summary className="min-h-11 py-2 text-gold-ink">{tx('সংস্করণ ও ব্যবহারের তথ্য', 'Version and source information')}</summary>
          <pre lang="en" className="whitespace-pre-wrap font-sans">{info}</pre>
        </details>
      )}
    </>
  )
}

export function EncEntryPage() {
  const { tx } = useI18n()
  const id = Number(useParams().id)
  const index = useIndex()
  const known = index.data?.items.find((i) => i.id === id)
  const entry = useContent(`enc:${known ? id : 'none'}`, () => (known ? loadHadith([id]) : Promise.resolve([])))
  const marks = useBookmarks('hadith')
  if (index.error || entry.error) return <LoadFailure onRetry={index.error ? index.retry : entry.retry} />
  if (!index.data) return <Loading />
  if (!known) return <EmptyState page title={tx('হাদিসটি পাওয়া যায়নি', 'Hadith not found')} action={<Link to="/hadith" className={buttonClass()}>{tx('হাদিসে ফিরুন', 'Back')}</Link>} />
  const h = entry.data?.[0]
  const chapters = index.data.categories.filter((c) => known.categories.includes(c.id))
  return (
    <>
      <Back to={chapters[0] ? `/hadith/enc?c=${chapters[0].id}` : '/hadith'} label={chapters[0]?.title ?? tx('হাদিস', 'Hadith')} />
      <PageHeader title={known.title} />
      <ReadingSize />
      {h ? <EncReading hadith={h} chapters={chapters} saved={!!marks?.some((m) => m.ref === `enc/${h.id}`)} /> : <Loading />}
    </>
  )
}

export function HadithSearchPage() {
  const { tx, num } = useI18n()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const deferred = useDeferredValue(query)
  const index = useIndex()
  const all = useContent('enc-all', loadAllHadith)
  const searchable = useMemo(() => all.data && prepare(all.data), [all.data])
  const results = useMemo(() => (searchable ? search(searchable, deferred) : []), [searchable, deferred])
  const [shown, setShown] = useState({ query, limit: PAGE })
  const limit = shown.query === query ? shown.limit : PAGE
  const ready = !!searchable && !!index.data
  const active = deferred.trim().length >= 2 || /^[\d০-৯]$/.test(deferred.trim())

  return (
    <>
      <Back to="/hadith" label={tx('হাদিস', 'Hadith')} />
      <PageHeader title={tx('হাদিস খুঁজুন', 'Search hadith')} sub={tx('বাংলা বা আরবি শব্দ, অথবা হাদিস নম্বর, হাদিস বিশ্বকোষে ও ছয় গ্রন্থে।', 'Bengali or Arabic words, or a hadith number, in the encyclopedia and the six collections.')} />
      <input type="search" autoFocus className="field max-w-md" aria-label={tx('খুঁজুন', 'Search')} placeholder={tx('যেমন: রোজা, نية, ৪৪৯৮', 'e.g. রোজা, نية, 4498')} value={query} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
      {all.error || index.error ? <div className="mt-4"><LoadFailure untitled onRetry={() => { all.retry(); index.retry() }} /></div>
        : !ready ? <Loading />
        : active && (
          <>
            <p role="status" className="mt-3 text-sm text-muted">{tx(`${num(results.length)}টি ফলাফল`, `${results.length} results`)}</p>
            {results.length === 0 && <p className="py-6">{tx('কিছু পাওয়া যায়নি। অন্য শব্দ বা বানান দিয়ে চেষ্টা করুন।', 'No matches. Try another word or spelling.')}</p>}
            <ul className="divide-y divide-line">
              {results.slice(0, limit).map((h) => <EncRow key={h.id} item={index.data!.items.find((i) => i.id === h.id)!} />)}
            </ul>
            {results.length > limit && <Button onClick={() => setShown({ query, limit: limit + PAGE })}>{tx('আরও দেখুন', 'Show more')}</Button>}
          </>
        )}
      <div className="mt-10"><BookSearch query={deferred} /></div>
    </>
  )
}
