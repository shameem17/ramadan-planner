# Project status — 2026-12-03

## Done and verified (Chromium, production build)
- Design system (tokens, light/dark, reusable components), sidebar and bottom navigation.
- Screens: Home, Planner, Daily Tracker, Quran list and reader, Hadith, Duas, Prayer Times, Progress, Settings.
- IndexedDB (Dexie) storage, bookmarks, goals, journal, habits.
- JSON backup, validated restore, full deletion.
- Offline-bundled content: surahs 1, 67, 93–114; Bukhari chapter 30; 18 duas.
- Typecheck, 17 unit tests, production build, 51 browser interaction checks, axe audit (11 routes, both themes),
  no horizontal overflow at 320px with largest text.

## Written but NOT verified live
- QuranEnc and AlQuran Cloud (other 90 surahs): blocked in the build environment. Only the failure path was tested.
- Recitation audio (Islamic Network): only the failure path.
- Remote hadith chapters: the dataset was reachable from the build script; fetching from the app itself was not tested.
- Run `npm run verify:apis`, then open surah 2, play an ayah, open Muslim chapter 13.

## Not done
- PWA / service worker: the app does not reload offline and is not installable.
- Quran juz navigation, full-surah audio, khatam planner; hadith search across chapters; qibla live compass; PDF export.
- Hijri date changes at midnight, not Maghrib.
- Not tested: real phones, Safari, Firefox, screen readers, deployment. Main JS chunk is 225 kB gzipped.

## Before public release
1. Scholar review of the dua selection, Bengali surah names and Bengali chapter titles (all editorial).
2. Hadith Bengali translators are unnamed in the dataset.
3. Bundled Quran Bengali text comes through `quran-json` (via Tanzil); confirm its terms or replace with a QuranEnc download.
4. Audio terms are personal/educational use.

## Next
PWA, then live-source verification, then Safari and real-device testing.
