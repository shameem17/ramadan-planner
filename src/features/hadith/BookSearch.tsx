import { Download } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Loading, Section } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { BOOKS, findBook, saveBook, savedSections, sectionsOf, type BookId } from '../../services/hadith'
import { useContent } from '../../services/useContent'
import { excerpt, prepareBooks, searchBooks, searchChapters } from './bookSearchLogic'
import { Row } from './parts'

const PAGE = 15

/**
 * Search of the six collections. Full text covers the chapters saved on this device; chapter titles
 * are searched in all of them. Saving a collection is an explicit, cancellable action.
 */
export function BookSearch({ query }: { query: string }) {
  const { tx, num } = useI18n()
  const [version, setVersion] = useState(0)
  const saved = useContent(`saved-sections:${version}`, savedSections)
  const entries = useMemo(() => saved.data && prepareBooks(saved.data), [saved.data])
  const [limit, setLimit] = useState({ query, n: PAGE })
  const shown = limit.query === query ? limit.n : PAGE
  const results = useMemo(() => (entries ? searchBooks(entries, query) : []), [entries, query])
  const chapters = useMemo(() => searchChapters(query), [query])
  const active = results.length > 0 || chapters.length > 0 || query.trim().length >= 2

  const [job, setJob] = useState<{ book: BookId; done: number; total: number } | null>(null)
  const [outcome, setOutcome] = useState<{ book: BookId; failed: number } | null>(null)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])
  const save = async (book: BookId) => {
    const controller = new AbortController()
    abort.current = controller
    setOutcome(null)
    setJob({ book, done: 0, total: 0 })
    const failed = await saveBook(book, { signal: controller.signal, onProgress: (done, total) => setJob({ book, done, total }) })
    if (abort.current === controller) abort.current = null
    setJob(null)
    setVersion((v) => v + 1)
    if (!controller.signal.aborted) setOutcome({ book, failed: failed.length })
  }

  const have = (book: BookId) => new Set(saved.data?.filter((s) => s.book === book).map((s) => s.section)).size

  return (
    <Section title={tx('ছয় গ্রন্থে খুঁজুন', 'Search the six collections')}>
      <p className="mb-3 text-sm text-muted">{tx('পূর্ণ লেখা খোঁজা যায় শুধু এই ডিভাইসে সংরক্ষিত অধ্যায়ে। অধ্যায়ের নাম (ইংরেজি) সব গ্রন্থে খোঁজা হয়। নিচে থেকে পুরো গ্রন্থ সংরক্ষণ করতে পারেন; প্রতিটি অধ্যায়ের জন্য একটি করে অনুরোধ যায়, যা শুধু গ্রন্থ ও অধ্যায় নম্বর জানায়, আপনার খোঁজা শব্দ নয়।', 'Full-text search covers chapters saved on this device. Chapter titles (English) are searched in every collection. You can save a whole collection below; each chapter is one request that reveals only the book and chapter number, never your search words.')}</p>

      {!entries ? (saved.error ? <p role="alert" className="text-danger">{tx('সংরক্ষিত অধ্যায় পড়া যায়নি।', 'Could not read the saved chapters.')}</p> : <Loading />) : active && (
        <>
          <p role="status" className="text-sm text-muted">{tx(`${num(results.length)}টি হাদিস, ${num(chapters.length)}টি অধ্যায়ের নাম মিলেছে`, `${results.length} hadith and ${chapters.length} chapter titles match`)}</p>
          {results.length === 0 && chapters.length === 0 && <p className="py-4">{tx('কিছু পাওয়া যায়নি। আরও অধ্যায় সংরক্ষণ করলে খোঁজার পরিধি বাড়বে।', 'No matches. Saving more chapters widens the search.')}</p>}
          <ul className="divide-y divide-line">
            {results.slice(0, shown).map((e) => {
              const b = findBook(e.book)!
              return <Row key={`${e.book}/${e.section}/${e.hadith.n}`} to={`/hadith/${e.book}/${e.section}?h=${e.hadith.n}`} lang="bn" title={excerpt(e.hadith.bn || e.hadith.ar, query)} detail={`${tx(b.bn, b.en)} · ${tx('হাদিস', 'hadith')} ${num(e.hadith.n)}`} />
            })}
          </ul>
          {results.length > shown && <Button onClick={() => setLimit({ query, n: shown + PAGE })}>{tx('আরও দেখুন', 'Show more')}</Button>}
          {chapters.length > 0 && (
            <>
              <h3 className="mt-4 text-base">{tx('অধ্যায়ের নাম', 'Chapter titles')}</h3>
              <ul className="divide-y divide-line">
                {chapters.slice(0, 20).map((c) => <Row key={`${c.book}/${c.section}`} to={`/hadith/${c.book}/${c.section}`} lang="en" title={c.name} detail={`${tx(findBook(c.book)!.bn, findBook(c.book)!.en)} · ${tx('অধ্যায়', 'Chapter')} ${num(c.section)}`} />)}
              </ul>
              {chapters.length > 20 && <p className="text-sm text-muted">{tx(`আরও ${num(chapters.length - 20)}টি আছে; শব্দ আরও নির্দিষ্ট করুন।`, `${chapters.length - 20} more; narrow the words.`)}</p>}
            </>
          )}
        </>
      )}

      <h3 className="mt-6 text-base">{tx('খোঁজার জন্য গ্রন্থ সংরক্ষণ', 'Save collections for searching')}</h3>
      <ul className="divide-y divide-line">
        {BOOKS.map((b) => {
          const total = sectionsOf(b.id).length
          const n = have(b.id)
          const running = job?.book === b.id
          return (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-1">
              <span>
                <span className="block">{tx(b.bn, b.en)}</span>
                <span className="block text-sm text-muted">
                  {running ? (job.total ? tx(`${num(job.done)} / ${num(job.total)} অধ্যায় আনা হয়েছে`, `${job.done} / ${job.total} chapters fetched`) : tx('শুরু হচ্ছে…', 'Starting…')) : tx(`${num(n)} / ${num(total)} অধ্যায় সংরক্ষিত`, `${n} / ${total} chapters saved`)}
                  {outcome?.book === b.id && (outcome.failed ? ` · ${tx(`${num(outcome.failed)}টি আনা যায়নি; আবার চেষ্টা করুন`, `${outcome.failed} failed; try again`)}` : ` · ${tx('সম্পন্ন', 'done')}`)}
                </span>
              </span>
              {running ? <Button variant="outline" onClick={() => abort.current?.abort()}>{tx('বাতিল', 'Cancel')}</Button>
                : n >= total ? <span className="text-sm text-muted">{tx('সব সংরক্ষিত', 'All saved')}</span>
                : <Button variant="outline" disabled={!!job} onClick={() => void save(b.id)}><Download aria-hidden size={16} />{tx('সংরক্ষণ করুন', 'Save')}</Button>}
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-sm text-muted">{tx('সংরক্ষিত অধ্যায় অফলাইনেও পড়া যায়, এবং সেটিংস থেকে মুছে ফেলা যায়।', 'Saved chapters can also be read offline and can be cleared in Settings.')}</p>
    </Section>
  )
}
