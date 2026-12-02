# রমজান সঙ্গী (Ramadan Companion)

Local-first Ramadan companion for Bengali-speaking Muslims. Static web app: no backend, accounts or tracking.

**State:** foundation only. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for what works.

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
Preferences are stored in LocalStorage. Fonts are bundled. The current build makes no third-party requests,
and a Content-Security-Policy in the built page restricts connections to its own origin.
The host serving the files, and later the public content sources, see ordinary network metadata such as your IP address.

## Documentation
[Architecture](docs/ARCHITECTURE.md), [Content sources](docs/API_PLAN.md), [Design system](docs/DESIGN_SYSTEM.md)
