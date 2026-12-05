import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { TextActions } from '../../components/ui/TextActions'
import { useI18n } from '../../i18n'
import { encLink, type EncHadith, type EncItem } from '../../services/hadeethenc'

export function Row({ to, title, detail, lang }: { to: string; title: string; detail?: string; lang?: string }) {
  return (
    <li>
      <Link to={to} className="group flex min-h-14 items-center gap-3 py-2">
        <span className="min-w-0 flex-1"><span lang={lang} className="block group-hover:text-gold-ink">{title}</span>{detail && <span className="block text-sm text-muted">{detail}</span>}</span>
        <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
      </Link>
    </li>
  )
}

export function Back({ to, label }: { to: string; label: string }) {
  return <Link to={to} className="-mt-2 mb-3 inline-flex min-h-11 items-center gap-2 text-gold-ink"><ArrowLeft aria-hidden size={18} />{label}</Link>
}

export function EncRow({ item }: { item: EncItem }) {
  const { tx, num } = useI18n()
  return <Row to={`/hadith/enc/${item.id}`} title={item.title} lang="bn" detail={`${tx('নম্বর', 'No.')} ${num(item.id)} · ${item.grade}`} />
}

/** One encyclopedia entry. Every field is shown as published; missing ones are labelled, never filled in. */
export function EncReading({ hadith: h, saved, chapters }: { hadith: EncHadith; saved: boolean; chapters: Array<{ id: number; title: string }> }) {
  const { tx, num } = useI18n()
  const label = `${tx('হাদিস', 'hadith')} ${num(h.id)}`
  const facts: Array<[string, string]> = [
    [tx('মান (HadeethEnc অনুযায়ী)', 'Grade (per HadeethEnc)'), h.grade || tx('তথ্য নেই', 'Not given')],
    [tx('সূত্র (তাখরিজ)', 'Reference (takhrij)'), h.takhrij || tx('তথ্য নেই', 'Not given')],
    [tx('HadeethEnc নম্বর', 'HadeethEnc number'), num(h.id)],
  ]
  return (
    <article className="max-w-[70ch]">
      <p lang="ar" dir="rtl" className="arabic arabic-long">{h.ar}</p>
      <p lang="bn" className="translation mt-6 whitespace-pre-line border-t border-line pt-5">{h.bn}</p>
      <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
        <div className="py-2">
          <dt className="text-muted">{tx('বর্ণনাকারী (উৎসের আরবি সূচনাবাক্য)', 'Narrator (source’s Arabic opening)')}</dt>
          <dd>{h.intro ? <span lang="ar" dir="rtl" className="arabic arabic-long block">{h.intro}</span> : tx('আলাদা তথ্য নেই', 'Not given separately')}</dd>
        </div>
        <div className="py-2">
          <dt className="text-muted">{tx('অধ্যায়', 'Chapter')}</dt>
          <dd>{chapters.length ? chapters.map((c) => <Link key={c.id} lang="bn" to={`/hadith/enc?c=${c.id}`} className="mr-4 inline-flex min-h-11 items-center text-gold-ink underline underline-offset-4">{c.title}</Link>) : tx('তথ্য নেই', 'Not given')}</dd>
        </div>
        {facts.map(([term, value]) => <div key={term} className="py-2"><dt className="text-muted">{term}</dt><dd lang="bn">{value}</dd></div>)}
      </dl>
      <TextActions type="hadith" refId={`enc/${h.id}`} saved={saved} label={label} copyText={`${h.ar}\n\n${h.bn}\n\n${h.grade} ${h.takhrij}\nHadeethEnc.com #${h.id}\n${encLink(h.id)}`} />
      {([[tx('ব্যাখ্যা', 'Explanation'), h.explanation], [tx('শিক্ষা', 'Benefits'), h.benefits]] as const).map(([title, text]) => text && (
        <details key={title} className="border-t border-line">
          <summary className="min-h-11 py-3 font-semibold">{title}</summary>
          <p lang="bn" className="translation whitespace-pre-line pb-4">{text}</p>
        </details>
      ))}
      <p className="border-t border-line pt-3 text-sm text-muted">
        {tx('উৎস: ', 'Source: ')}<a href={encLink(h.id)} target="_blank" rel="noreferrer" className="text-gold-ink underline underline-offset-4">HadeethEnc.com</a>
        {tx('। অনুবাদে ভুল দেখলে উৎসকে জানান।', '. Please report translation errors to the source.')}
      </p>
    </article>
  )
}
