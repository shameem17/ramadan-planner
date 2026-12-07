# Project status — 2026-12-06

## Production QA audit (branch audit/production-qa)
- Fixed two high-severity bugs (a backup with no tables could erase data; a bad restored value crashed Home) and
  several smaller ones. Full report: docs/QA_AUDIT.md.
- Verified: typecheck, 110 unit tests, production build, Chromium checks.
- **Not ready for public release:** live Quran APIs and audio, real devices, Safari, Firefox, screen readers,
  deployment and content review are all outstanding.

## PWA and privacy (merged)
- Manifest, icons, service worker, offline app shell, update prompt, install button, offline notice and fallbacks.
- Settings: offline status, optional encyclopedia download, backup/restore, PDF report link, full reset. New `/privacy` page.
- Privacy audit fixes: spell check off, fuller reset across tabs, tighter CSP. Details and limits: docs/PRIVACY_AND_OFFLINE.md.
- Verified: typecheck, 105 unit tests, production build, 62 Chromium checks with the server stopped, fresh-install offline run.
- Not verified: real devices, Safari, Firefox, screen readers, HTTPS deployment, live content APIs and audio.
- Offline audio playback is not supported; audio can be downloaded as files. Main JS chunk is about 266 kB gzipped.

## Ramadan Progress and Analytics (merged)
- Progress has four sections: Summary (daily, weekly, whole period), Fasting and Salah, Quran (with khatam),
  Voluntary and goals (voluntary worship, habits, good deeds, goals). Periods: this/last Ramadan, 7 and 30 days.
- All figures come from `features/progress/analytics.ts` over local records. No combined score. "Not recorded"
  is never counted as missed.
- PDF report at `/progress/report`: made through the browser's print dialog (Save as PDF), so Bengali is shaped
  correctly and no library or server is used. Journal text is never included; deed text only if ticked.
- Verified: typecheck, 95 unit tests, production build, Chromium checks against a seeded 30-day dataset counted
  independently, axe and 320px largest text (en light, bn dark), PDF rendered in both languages, no external requests.
- Not verified: print dialog on real phones (especially iOS and installed apps), Safari, Firefox, screen readers.
- Limits: goals have no year, so one goal list is measured against whichever period is shown; manual goals and
  khatam are current values; habits count days before they were created; counted habits use the current target.

## Prayer Times and Islamic Calendar (merged)
- Location: browser geolocation with a message for each failure, preset cities, offline search of 3,022 cities
  (GeoNames), or manual coordinates. Every location has its own IANA timezone; times use it, not the device's.
- 12 Adhan methods, Hanafi/Shafi Asr, all parameters shown on screen; next prayer countdown (sunrise excluded),
  suhoor/iftar, qibla bearing and distance.
- Hijri: Intl Umm al-Qura (civil calendar fallback, never a silent Gregorian one), -2..+2 adjustment,
  optional change at Maghrib, month calendar with main observances.
- Automatic rules: seventh-of-the-night above 48 degrees latitude; Umm al-Qura Isha 120 minutes in Ramadan.
- Verified: typecheck, 77 unit tests in five device timezones, production build, 28 Chromium checks
  (incl. denied/granted geolocation, 320px largest text, axe in both languages and themes).
- Not verified: times against an official local timetable, real phones, Safari, Firefox, screen readers.
- Added (missing-modules): per-prayer minute offsets (±30 per time, in Calculation settings; applied to every
  time, countdown, suhoor/iftar and the Maghrib date change), a live qibla compass (device sensor, manual
  magnetic declination, aligned state, clear unsupported/denied/no-north messages), and the optional Maghrib date
  change now also in Tracker (date and Ramadan day shown for the next Islamic day; records stay under the civil
  date) and Planner (default selection moves to the next day).
- Verified: 130 unit tests; Chromium checks with a simulated orientation sensor and a faked clock. Not verified:
  the compass on a real phone (iOS permission flow, Android sensor accuracy), declination is user-entered.
- Limits: city names are English (except presets) and some use older spellings; timezone lookup is approximate
  near borders (editable).

## Hadith and Dua libraries (merged)
- Hadith: HadeethEnc encyclopedia (1,925, bundled) with chapter browsing, search, grade, takhrij, narrator opening,
  explanation; daily hadith (also on Home); local bookmarks; the six books as before.
- Duas: eight requested categories, featured Arabic phrase cut from source text, Bengali meaning, reference, grade,
  local bookmarks. No verified Bengali pronunciation exists in our sources, and none is shown.
- Verified: typecheck, 49 unit tests, production build, Chromium checks (bookmarks across reload, 320px, axe on
  7 routes in both themes, no external requests on these screens).
- Added (missing-modules): search across the six collections. Full text covers chapters saved on the device
  (plus bundled Bukhari 30); chapter titles are searched in all six. A "Save collections for searching" panel
  fetches a whole book (one request per chapter, three at a time, cancellable, progress shown).
- Verified: unit tests for matching (Bengali, Arabic without vowel marks, numbers, titles); Chromium with mocked
  chapters (save, search, reload offline). Not verified against the real dataset: chapter count, size and speed.
- Limits: first encyclopedia search loads about 12 MB of bundled files (uncompressed). Offline use needs the
  download in Settings. Six-book full text needs each collection saved first.
- Before release: compare HadeethEnc files with the official download; scholar review of dua selection and titles.

## Quran reading module (merged)
- Surah and juz navigation, RTL reader with Bengali translation, ayah and full-surah audio, 4 reciters,
  repeat, speed, bookmarks, favorites, automatic last-read, font sizes, khatam planner.
- Verified: typecheck, 38 unit tests, production build, 39 Chromium checks with **simulated** content and audio
  services (incl. 320px large text and axe in both themes).
- Not verified: live APIs and audio, real phones, Safari (audio autoplay between ayahs), screen readers.
- Added (missing-modules): download of a full surah or a single ayah to the device (browser download, file named
  with surah, ayah and reciter; progress, cancel, error states; fallback link if the server refuses the fetch).
  The app keeps no audio itself; playback is still online only.
- Verified: unit tests; Chromium with a **mocked** audio host (success, 404, blocked). Not verified: the real
  cdn.islamic.network allowing cross-origin fetch (CORS) and file sizes; if blocked, the fallback opens the file.
- Not included: Bengali transliteration (no verified source), offline playback, verse highlighting during full-surah audio.
- Main JS chunk is now about 244 kB gzipped.

## Ramadan Planner and Daily Tracker (merged into main)
- 30-day calendar for this/next and the previous Ramadan; day strip; monthly progress in four separate categories.
- Records: fasting, five salah, taraweeh, tahajjud, Quran pages/Juz/minutes/listening, adhkar, istighfar, durood,
  duas, sadaqah and deeds, custom habits (yes/no or count; voluntary or personal), goals, notes, journal.
- Future days: notes, plans and habit setup only; records are locked.
- Verified: typecheck, 24 unit tests, production build, 60 Chromium checks (reload, full browser restart,
  320px at largest text, axe on 4 tracker/planner/progress routes, both themes and languages).
- Known limit: a reload within milliseconds of the last keystroke can lose the last typed text
  (reloads 100 ms or later kept it).
- New optional fields only; no database version change; old backups still restore.

## Done and verified (Chromium, production build)
- Design system (tokens, light/dark, reusable components), sidebar and bottom navigation.
- Screens: Home, Planner, Daily Tracker, Quran list and reader, Hadith, Duas, Prayer Times, Progress, Settings.
- IndexedDB (Dexie) storage, bookmarks, goals, journal, habits.
- JSON backup, validated restore, full deletion.
- Offline-bundled content: surahs 1, 67, 93–114; Bukhari chapter 30; 18 duas.
- Typecheck, 17 unit tests, production build, 51 browser (first release) interaction checks, axe audit (11 routes, both themes),
  no horizontal overflow at 320px with largest text.

## Written but NOT verified live
- QuranEnc and AlQuran Cloud (other 90 surahs): blocked in the build environment. Only the failure path was tested.
- Recitation audio (Islamic Network): only the failure path.
- Remote hadith chapters: the dataset was reachable from the build script; fetching from the app itself was not tested.
- Run `npm run verify:apis`, then open surah 2, play an ayah, open Muslim chapter 13.

## Not done
- Offline recitation playback (replaced by the download option, by decision).
- Live compass on real hardware; real-dataset six-book search; real audio-host download are untested.
- Not tested: real phones, Safari, Firefox, screen readers, deployment. Main JS chunk is 244 kB gzipped.

## Before public release
1. Scholar review of the dua selection, Bengali surah names and Bengali chapter titles (all editorial).
2. Hadith Bengali translators are unnamed in the dataset.
3. Bundled Quran Bengali text comes through `quran-json` (via Tanzil); confirm its terms or replace with a QuranEnc download.
4. Audio terms are personal/educational use.

## Next
Deploy to HTTPS, live-source verification, then Safari and real-device testing.
