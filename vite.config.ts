import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { serviceWorker } from './build/pwa.ts'

// Production only: the dev server needs inline scripts and websockets.
// Add content hosts to connect-src / media-src as integrations land (see docs/API_PLAN.md).
// Any change here must also be reflected on the privacy page (src/features/privacy).
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self' https://quranenc.com https://api.alquran.cloud https://cdn.jsdelivr.net https://raw.githubusercontent.com https://cdn.islamic.network",
  "media-src https://cdn.islamic.network",
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

const cspMeta: Plugin = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
  ],
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), cspMeta, serviceWorker()],
})
