# Project status — 2026-12-02

Ramadan 1448 is about 68 days away (Umm al-Qura estimate, early February 2027).

## Done and verified
- **Phase 1:** architecture, folder structure, navigation map, database schema (design only), data flow,
  content-source research, design system.
- **Phase 2:** Vite + React + strict TypeScript + Tailwind; hash router; responsive shell (side rail / tab bar);
  Bengali default with English; light, dark and system theme; UI and Arabic text size; Hijri offset;
  Gregorian and Hijri date, moon shape and Ramadan countdown; offline notice; error boundary; build-time CSP.
- Checks: typecheck, 8 unit tests, production build; Chromium at 360px and 1280px: no horizontal overflow
  (also at largest text), preferences survive reload, no console errors, no third-party requests.

## Not done
- Planner, Quran, prayer times, hadith, duas, progress: routes show "not built yet".
- No IndexedDB, PWA/service worker (offline reload does not work), backup, restore, reset or PDF export.
- Not tested: real phones, Safari, Firefox, screen readers, automated contrast audit, deployment.
- shadcn/ui, Framer Motion, Dexie, Recharts, Adhan: not installed until used.
- Hijri date changes at midnight, not Maghrib.

## Decisions
- Hash routing; relative asset base.
- Self-hosted fonts.
- Content cache and personal data in separate databases.
- Quran: QuranEnc (Abu Bakr Zakaria) primary; AlQuran Cloud fallback. quran.com API rejected (needs a server secret).
- No Bengali Quran transliteration until a verified source exists.

## Proposed roadmap change
Build the database (Phase 4) **before** the planner UI (Phase 3), so no tracker is ever shown that cannot save.

| Order | Work |
|---|---|
| next | Dexie schema, repositories, validation, tests (was Phase 4) |
| then | Daily planner and dashboard (3), with early JSON export as a safety net |
| then | Prayer times and calendar (5), Quran (6), Hadith and Duas (7), Analytics (8), PWA/restore/PDF (9), QA/deploy (10) |

## Open questions for the owner
1. Hadith Bengali translators are unnamed in the free dataset. Publish with a clear notice, or obtain a licensed translation first?
2. Will the app ever be commercial? Recitation audio is offered for personal and educational use.
3. Who will review the dua list (and any pronunciation) before release?
4. Please run `npm run verify:apis` and share the output.

## Exact next steps
1. `npm i dexie dexie-react-hooks`; add `fake-indexeddb` for tests.
2. `src/db/schema.ts` as in docs/ARCHITECTURE.md section 4; one repository per table group.
3. Tests: create, edit past day, date keys, offset change leaves records in place.
4. Planner page `/planner/:date`: day strip, fasting and five-salah one-tap controls first.
