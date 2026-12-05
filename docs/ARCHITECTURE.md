# Architecture

## 1. Product architecture
Static single-page app. No backend, accounts or analytics. Two kinds of data never mix:

| Kind | Examples | Storage | Network |
|---|---|---|---|
| Personal | fasting, salah, journal, goals, bookmarks, location | IndexedDB `ramadan-personal` | never leaves the device |
| Public content | Quran, translation, hadith | IndexedDB `ramadan-content` (disposable cache) | fetched from public sources |
| UI preferences | theme, language, font scale, Hijri offset | LocalStorage | never |

Two databases mean backup and reset act on personal data without touching the cache.
A Content-Security-Policy (added at build time) restricts `connect-src`; each new content host is added explicitly.
Content hosts see ordinary request metadata (IP address, requested surah or book).

## 2. Folder structure
`*` = planned, not created yet.

    src/
      app/          router, navigation config, error boundary
      components/   layout/ (shell), ui/ (shared primitives)
      features/     home/ settings/ placeholder/
                    planner* prayer* quran* hadith* duas* progress* journal* backup*
                      (each: components/, pages, logic.ts, logic.test.ts)
      db/*          Dexie schemas, migrations, repositories
      services/*    one module per external source
      stores/       Zustand (UI and preference state only)
      i18n/         bn (source of truth), en
      lib/          pure utilities (dates, numerals)
      styles/       design tokens

## 3. Navigation map
Hash routing, so any static host works without rewrite rules.

    /            আজ (Home)
    /planner     দিনলিপি        (/planner/:date*, journal inside the day)
    /quran       কুরআন         (/quran/:surah*, /quran/juz/:n*, /quran/bookmarks*, /quran/khatam*)
    /prayer      নামাজের সময়    (qibla and Hijri calendar inside)
    /hadith      হাদিস         (/hadith/:book/:section*)
    /duas        দোয়া          (/duas/:category*)
    /progress    অগ্রগতি        (goals inside)
    /settings    সেটিংস         (data management inside)
    /more        mobile only: links to the four items not in the tab bar

## 4. Database schema (Dexie, Phase 3)
All records carry `updatedAt` (epoch ms). `date` is the local civil date `YYYY-MM-DD`, never a UTC timestamp.
Ramadan day numbers are derived from date + Hijri offset and are not stored, so changing the offset never moves records.

`ramadan-personal` v1 (`&` primary key, `[a+b]` compound index):

| Table | Indexes | Fields |
|---|---|---|
| fasting | &date | status: fasted, notFasting, madeUp, unset; note? |
| salah | &date | fajr..isha: unset, onTime, jamaah, qada; taraweehRakats?; tahajjud? |
| quranLog | &id, date | kind: read/listen; from {surah,ayah}; to {surah,ayah}; minutes? |
| dailyWorship | &date | adhkarMorning, adhkarEvening, istighfar, durood, duaIds[] |
| goodDeeds | &id, date | type: sadaqah/deed; text (amounts optional, free text) |
| habits | &id, archived | title, kind: check/count, target?, createdAt |
| habitLog | &[habitId+date], date | value |
| goals | &id, hijriYear | title, metric, target, manualValue? |
| journal | &date | text, tags[] |
| bookmarks | &id, [type+ref] | type: ayah/hadith/dua; ref; favorite; note? |
| meta | &key | lastRead, khatam plan, location (coords stay local) |

Preferences stay in LocalStorage (small, needed before first paint) and are included in backups.
"Custom activities" and "daily habits" share `habits`.
Backup file: `{ app, schemaVersion, exportedAt, preferences, tables }`; validated completely before any write; restore runs in one transaction.

## 5. Data flow
    Personal:  UI -> feature logic -> repository -> Dexie
               UI <- useLiveQuery <----------------- Dexie
    Content:   UI -> hook -> service -> cache hit? -> else fetch -> validate shape -> cache -> UI
    Prefs:     UI -> Zustand (persist) -> LocalStorage

Dexie is the single source of truth for personal records; they are not copied into Zustand.
Every content hook exposes loading, empty, error (with retry), offline and success states.

## Update 2026-12-03
Routes added: `/tracker/:date?` (daily records) separate from `/planner` (Ramadan plans and goals). A `plans` table was added.
Screen copy is written beside each screen as `tx(bangla, english)`; `i18n/` keeps shell vocabulary only.
Location is stored in `meta`; calculation method and madhab in preferences.

## Update 2026-12-04: Quran module
Routes: `/quran` (`?t=juz|saved`), `/quran/:surah?ayah=`, `/quran/juz/:juz`, `/quran/khatam`.
Reader routes hide the app navigation. Logic is in `features/quran/logic.ts`; playback in `useRecitation.ts`.
`meta.lastRead` is saved automatically after about two seconds at the reading line.
`meta.khatam` is `{ start, days, done, day: { date, from } }`, counted in pages and separate from tracker logs.
Favorites are bookmarks of type `favorite` (`"2"` or `"2:255"`). No database version change.
A backup containing favorites cannot be restored by an older build.

## Update: prayer times and dates
- A prayer time is an instant. `lib/timezone.civilDate` gives the calendar date at the location; Adhan and the
  Hijri helpers receive that date, and clock times are formatted in the location's IANA zone.
- Location (`meta.location`) is `{ name, nameEn, lat, lng, timeZone }`. Older records without a zone are filled in once.
- Personal records remain keyed by the device's civil date.

## Update: PWA
`build/sw.js` is a hand-written worker; `build/pwa.ts` fills in its file list at build time. Shell cache per version;
one content cache keyed by file revision. Only listed same-origin files are handled; content APIs stay in IndexedDB.
`src/pwa/` holds registration and the optional encyclopedia download. See PRIVACY_AND_OFFLINE.md.
