import { bundled } from '../../services/content'
import type { Ayah } from '../../services/quran'
import type { Hadith } from '../../services/hadith'
import { SURAH_BN } from '../../content/surahNames'
import { loadHadith } from '../../services/hadeethenc'

export const CATEGORIES = [
  { id: 'suhoor-iftar', bn: 'সেহরি ও ইফতার', en: 'Suhoor and Iftar' }, { id: 'morning-evening', bn: 'সকাল-সন্ধ্যা', en: 'Morning and evening' },
  { id: 'forgiveness', bn: 'ক্ষমা প্রার্থনা', en: 'Forgiveness' }, { id: 'qadr', bn: 'লাইলাতুল কদর', en: 'Laylat al-Qadr' },
  { id: 'last-ten', bn: 'শেষ দশক', en: 'Last ten nights' }, { id: 'protection', bn: 'আশ্রয় ও হিফাজত', en: 'Protection' },
  { id: 'gratitude', bn: 'কৃতজ্ঞতা', en: 'Gratitude' }, { id: 'daily', bn: 'দৈনন্দিন জীবন', en: 'Daily life' },
] as const
export type CategoryId = (typeof CATEGORIES)[number]['id']

interface Entry {
  id: string; categories: CategoryId[]; bn: string; en: string
  /** Exactly one source: Quran ayahs, a hadith-api item, or a HadeethEnc number. */
  ayahs?: string[]; hadith?: string; enc?: number
  /** Arabic words to feature; the phrase is cut from the source text between them. */
  pick?: [string, string]
  /** A narration about the occasion, not a supplication to recite. */
  guidance?: boolean
}

const range = (surah: number, count: number) => Array.from({ length: count }, (_, i) => `${surah}:${i + 1}`)

// References only. All Arabic and Bengali text is loaded from the generated content files.
// The choice of entries, their titles and categories are editorial. Ids are stored in bookmarks: never rename one.
const ENTRIES: Entry[] = [
  { id: 'suhoor-blessing', categories: ['suhoor-iftar'], bn: 'সেহরির বরকত', en: 'The blessing of suhoor', enc: 4498, guidance: true },
  { id: 'suhoor-time', categories: ['suhoor-iftar'], bn: 'সেহরি ও ফজরের মধ্যবর্তী সময়', en: 'Time between suhoor and prayer', enc: 4457, guidance: true },
  { id: 'iftar', categories: ['suhoor-iftar'], bn: 'ইফতারের সময়', en: 'At iftar', hadith: 'abudawud/2357', pick: ['ذهب', 'شاء الله'] },
  { id: 'iftar-host', categories: ['suhoor-iftar', 'gratitude'], bn: 'যিনি ইফতার করান তাঁর জন্য', en: 'For one who hosts you', enc: 10110, pick: ['أفطر', 'الملائكة'] },

  { id: 'morning-evening-lord', categories: ['morning-evening'], bn: 'সকাল ও সন্ধ্যায় উপনীত হলে', en: 'On reaching morning and evening', enc: 5490, pick: ['اللهم', 'النشور'] },
  { id: 'morning-refuge', categories: ['morning-evening', 'protection'], bn: 'সকাল, সন্ধ্যা ও শোয়ার সময়', en: 'Morning, evening and bedtime', enc: 3006, pick: ['اللهم', 'إلى مسلم'] },
  { id: 'wellbeing-full', categories: ['morning-evening', 'protection'], bn: 'নিরাপত্তা ও সুস্থতা চেয়ে', en: 'Asking for safety and wellbeing', enc: 5485, pick: ['اللهم', 'من تحتي'] },
  { id: 'evening-kingdom', categories: ['morning-evening'], bn: 'সন্ধ্যার যিকর', en: 'Evening remembrance', enc: 3008 },
  { id: 'harm-name', categories: ['morning-evening', 'protection'], bn: 'আকস্মিক বিপদ থেকে (তিনবার)', en: 'Against sudden harm (three times)', enc: 6093, pick: ['بسم', 'العليم'] },
  { id: 'wellbeing', categories: ['morning-evening', 'protection'], bn: 'সুস্থতা ও বিপদ থেকে আশ্রয়', en: 'Health and refuge', hadith: 'abudawud/5090' },

  { id: 'sayyidul-istighfar', categories: ['forgiveness', 'morning-evening'], bn: 'সাইয়্যিদুল ইস্তিগফার', en: 'The foremost prayer for pardon', enc: 5503, pick: ['اللهم', 'الذنوب إلا أنت'] },
  { id: 'sujud-forgive', categories: ['forgiveness'], bn: 'সিজদায় ক্ষমা চাওয়া', en: 'Pardon in prostration', enc: 5470, pick: ['اللهم', 'وسره'] },
  { id: 'adam', categories: ['forgiveness'], bn: 'নিজের ভুলের ক্ষমা চেয়ে', en: 'Seeking pardon', ayahs: ['7:23'] },
  { id: 'burden', categories: ['forgiveness'], bn: 'ভুল-ত্রুটি ও ভার থেকে মুক্তি', en: 'Relief from burdens', ayahs: ['2:286'] },
  { id: 'mercy', categories: ['forgiveness'], bn: 'ক্ষমা ও রহমত', en: 'Forgiveness and mercy', ayahs: ['23:118'] },
  { id: 'fire', categories: ['forgiveness', 'protection'], bn: 'গুনাহ মাফ ও আগুন থেকে রক্ষা', en: 'Pardon and safety from the Fire', ayahs: ['3:16'] },
  { id: 'brothers', categories: ['forgiveness'], bn: 'আগের মুমিনদের জন্য', en: 'For believers before us', ayahs: ['59:10'] },
  { id: 'family-forgive', categories: ['forgiveness'], bn: 'নিজের ও বাবা-মায়ের ক্ষমা', en: 'For self and parents', ayahs: ['14:41'] },
  { id: 'nuh', categories: ['forgiveness'], bn: 'বাবা-মা ও মুমিনদের জন্য ক্ষমা', en: 'Pardon for parents and believers', ayahs: ['71:28'] },

  { id: 'qadr', categories: ['qadr', 'last-ten', 'forgiveness'], bn: 'লাইলাতুল কদরের রাতে', en: 'On Laylat al-Qadr', hadith: 'tirmidhi/3513', pick: ['اللهم', 'عني'] },
  { id: 'qadr-seek', categories: ['qadr', 'last-ten'], bn: 'বেজোড় রাতে কদর খোঁজা', en: 'Seek it on the odd nights', enc: 4540, guidance: true },
  { id: 'last-ten-night', categories: ['last-ten'], bn: 'শেষ দশকে রাত জাগা', en: 'Keeping the nights alive', enc: 4944, guidance: true },
  { id: 'last-ten-effort', categories: ['last-ten'], bn: 'শেষ দশকে বেশি পরিশ্রম', en: 'Greater effort in the last ten', enc: 3755, guidance: true },

  { id: 'blessing-loss', categories: ['protection', 'gratitude'], bn: 'নিয়ামত হারানো থেকে আশ্রয়', en: 'Against losing blessings', enc: 5488, pick: ['اللهم', 'سخطك'] },
  { id: 'new-place', categories: ['protection'], bn: 'কোনো স্থানে নামলে', en: 'On stopping somewhere', enc: 5932, pick: ['أعوذ', 'ما خلق'] },
  { id: 'whispers', categories: ['protection'], bn: 'শয়তানের প্ররোচনা থেকে', en: 'Against devilish whispers', ayahs: ['23:97', '23:98'] },
  { id: 'falaq', categories: ['protection'], bn: 'সূরা আল-ফালাক', en: 'Surah al-Falaq', ayahs: range(113, 5) },
  { id: 'nas', categories: ['protection'], bn: 'সূরা আন-নাস', en: 'Surah an-Nas', ayahs: range(114, 6) },
  { id: 'yunus', categories: ['protection', 'forgiveness'], bn: 'কষ্টের সময় (দোয়া ইউনুস)', en: 'In distress', ayahs: ['21:87'] },

  { id: 'help-thank', categories: ['gratitude', 'daily'], bn: 'প্রতি সালাতের পর', en: 'After each prayer', enc: 3518, pick: ['اللهم', 'عبادتك'] },
  { id: 'sulayman', categories: ['gratitude'], bn: 'নিয়ামতের শোকর করার সামর্থ্য', en: 'To be thankful', ayahs: ['27:19'] },
  { id: 'forty', categories: ['gratitude'], bn: 'শোকর ও নেক সন্তান', en: 'Thankfulness and offspring', ayahs: ['46:15'] },
  { id: 'after-food', categories: ['gratitude', 'daily'], bn: 'খাওয়ার পর', en: 'After eating', enc: 5431, pick: ['الحمد', 'قوة'] },
  { id: 'table', categories: ['gratitude', 'daily'], bn: 'দস্তরখান তোলার সময়', en: 'When the meal is cleared', enc: 4828, pick: ['الحمد', 'ربنا'] },

  { id: 'eating', categories: ['daily'], bn: 'খাওয়ার শুরুতে', en: 'Before eating', hadith: 'abudawud/3767' },
  { id: 'sleep', categories: ['daily', 'gratitude'], bn: 'বিছানায় গেলে', en: 'On going to bed', enc: 5882, pick: ['الحمد', 'مؤوي'] },
  { id: 'leave-home', categories: ['daily', 'protection'], bn: 'ঘর থেকে বের হলে', en: 'Leaving home', enc: 3504, pick: ['بسم', 'إلا بالله'] },
  { id: 'mosque', categories: ['daily'], bn: 'মসজিদে প্রবেশ ও বের হওয়া', en: 'Entering and leaving the mosque', enc: 65092, pick: ['اللهم', 'من فضلك'] },
  { id: 'toilet-in', categories: ['daily', 'protection'], bn: 'শৌচাগারে প্রবেশের সময়', en: 'Entering the toilet', enc: 3150, pick: ['اللهم', 'والخبائث'] },
  { id: 'toilet-out', categories: ['daily'], bn: 'শৌচাগার থেকে বের হলে', en: 'Leaving the toilet', enc: 10046, pick: ['غفرانك', 'غفرانك'] },
  { id: 'moon', categories: ['daily'], bn: 'নতুন চাঁদ দেখলে', en: 'On sighting the new moon', hadith: 'tirmidhi/3451' },
  { id: 'parents', categories: ['daily'], bn: 'বাবা-মায়ের জন্য', en: 'For parents', ayahs: ['17:24'] },
  { id: 'children', categories: ['daily'], bn: 'স্ত্রী-সন্তানের জন্য', en: 'For spouse and children', ayahs: ['25:74'] },
  { id: 'ilm', categories: ['daily'], bn: 'জ্ঞান বৃদ্ধির জন্য', en: 'For more knowledge', ayahs: ['20:114'] },
  { id: 'ease', categories: ['daily'], bn: 'কাজ সহজ হওয়ার জন্য', en: 'For ease in a task', ayahs: ['20:25', '20:26', '20:27', '20:28'] },
  { id: 'good', categories: ['daily'], bn: 'দুনিয়া ও আখিরাতের কল্যাণ', en: 'Good in both worlds', ayahs: ['2:201'] },
  { id: 'steadfast', categories: ['daily'], bn: 'হিদায়াতে অটল থাকা', en: 'Steadfast hearts', ayahs: ['3:8'] },
  { id: 'accept', categories: ['daily'], bn: 'আমল কবুলের জন্য', en: 'For acceptance', ayahs: ['2:127'] },
]

export interface Dua {
  id: string; categories: CategoryId[]; title: [string, string]; guidance: boolean
  arabic: string; highlight: string; bangla: string; source: string; grade?: string; link?: string
  /** Only text checked by a named reviewer may go here. No such source has been found yet. */
  pronunciation?: { text: string; reviewer: string }
}

const MARK = /\p{M}/u

/** Substring of `text` from the word `first` to the word `last`, compared without vowel marks. Returns all of it if not found. */
export function excerpt(text: string, first: string, last: string): string {
  let bare = ''
  const at: number[] = []
  for (let i = 0; i < text.length; i++) if (!MARK.test(text[i]!)) { bare += text[i]; at.push(i) }
  const strip = (v: string) => v.replace(/\p{M}/gu, '')
  const from = bare.indexOf(strip(first))
  const to = from < 0 ? -1 : bare.indexOf(strip(last), from)
  if (to < 0) return text
  let end = at[to + strip(last).length - 1]! + 1
  while (end < text.length && MARK.test(text[end]!)) end++
  return text.slice(at[from], end)
}

const HADITH_BOOK: Record<string, string> = { abudawud: 'সুনানে আবু দাউদ', tirmidhi: 'জামে তিরমিজি' }
const bnNum = (v: string | number) => String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!)

export async function loadDuas(): Promise<Dua[]> {
  const encIds = ENTRIES.flatMap((e) => (e.enc ? [e.enc] : []))
  const [q, h, enc] = await Promise.all([
    bundled('duas-quran.json') as Promise<Record<string, Ayah>>,
    bundled('duas-hadith.json') as Promise<Record<string, Hadith>>,
    loadHadith(encIds),
  ])
  return ENTRIES.map((e): Dua => {
    const base = { id: e.id, categories: e.categories, title: [e.bn, e.en] as [string, string], guidance: !!e.guidance }
    if (e.ayahs) {
      const list = e.ayahs.map((r) => q[r]!)
      const [surah, first] = e.ayahs[0]!.split(':')
      const last = e.ayahs.at(-1)!.split(':')[1]
      const arabic = list.map((a) => a.ar).join(' ۝ ')
      return { ...base, arabic, highlight: arabic, bangla: list.map((a) => a.bn).join(' '), source: `সূরা ${SURAH_BN[Number(surah) - 1]} ${bnNum(surah!)}:${bnNum(first!)}${last !== first ? `–${bnNum(last!)}` : ''}` }
    }
    // The featured phrase is cut out of the source text itself, never retyped.
    const cut = (ar: string) => (e.pick ? excerpt(ar, ...e.pick) : ar)
    if (e.enc) {
      const item = enc.find((x) => x.id === e.enc)!
      return { ...base, arabic: item.ar, highlight: cut(item.ar), bangla: item.bn, source: `HadeethEnc ${bnNum(item.id)} ${item.takhrij}`, grade: item.grade, link: `/hadith/enc/${item.id}` }
    }
    const [book, number] = e.hadith!.split('/')
    const item = h[e.hadith!]!
    return { ...base, arabic: item.ar, highlight: cut(item.ar), bangla: item.bn, source: `${HADITH_BOOK[book!]} ${bnNum(number!)}`, grade: item.grades[0] && `${item.grades[0].grade}, ${item.grades[0].name}` }
  })
}
