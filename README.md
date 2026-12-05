# রমজান সঙ্গী (Ramadan Companion)

Local-first Ramadan companion for Bengali-speaking Muslims. Static web app: no backend, accounts or tracking.

**State:** all main screens work; not yet a PWA. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Setup
Needs Node 20.19+ or 22.12+.

    npm ci
    npm run dev          # development server
    npm run typecheck
    npm test
    npm run build        # output in dist/
    npm run preview      # serve the build
    npm run verify:apis  # live check of content sources (needs open internet)

## Deployment
Upload `dist/` to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages).
Build command `npm run build`, output directory `dist`, no environment variables.
Asset paths are relative and routing is hash-based, so sub-folders work without rewrite rules.
Serve over HTTPS (needed later for geolocation and the service worker).
Not yet deployed anywhere.

## Privacy
Records stay in IndexedDB and preferences in LocalStorage. Fonts are bundled. Opening uncached Quran or hadith
chapters, or playing audio, contacts public content hosts, which see ordinary network metadata such as your IP address.
No personal record is sent. A Content-Security-Policy limits connections to those hosts.

## Bundled content
`node scripts/build-content.mjs` regenerates Quran, hadith and dua files from quran-json 3.1.2 and fawazahmed0/hadith-api.
`node scripts/build-cities.mjs` regenerates `public/content/cities.json` (GeoNames, CC BY 4.0, via all-the-cities; credit required).
`node scripts/build-hadeethenc.mjs` regenerates `public/content/hadeethenc` (HadeethEnc.com Bengali, v1.56.0; text unaltered, credit required).

## Documentation
[Architecture](docs/ARCHITECTURE.md), [Content sources](docs/API_PLAN.md), [Design system](docs/DESIGN_SYSTEM.md)
