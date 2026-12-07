import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { NETWORK_SOURCES } from './features/privacy/content'

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const sources = walk('src').filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.')).map((f) => ({ file: f.replaceAll('\\', '/'), text: readFileSync(f, 'utf8') }))
const filesMatching = (pattern: RegExp) => sources.filter((s) => pattern.test(s.text)).map((s) => s.file).sort()
const csp = readFileSync('vite.config.ts', 'utf8')
const cspHosts = (directive: string) => (csp.match(new RegExp(`"${directive} ([^"]*)"`))?.[1] ?? '').split(' ').filter((v) => v.startsWith('https://')).map((v) => v.slice(8))

/* Guards against a future change quietly adding a way for data to leave the device. */
describe('privacy', () => {
  it('lists on the privacy page exactly the hosts the security policy allows', () => {
    expect([...new Set([...cspHosts('connect-src'), ...cspHosts('media-src')])].sort()).toEqual(NETWORK_SOURCES.map((s) => s.host).sort())
  })
  it('makes requests from one place only', () => {
    expect(filesMatching(/\bfetch\(/)).toEqual(['src/services/content.ts'])
    expect(filesMatching(/new Audio\(/)).toEqual(['src/features/quran/useRecitation.ts'])
  })
  it('has no other way to send data', () => {
    expect(filesMatching(/sendBeacon|XMLHttpRequest|new WebSocket|new EventSource|new Image\(|document\.cookie|<iframe|<form[^>]*action=/)).toEqual([])
  })
  it('uses web storage only for preferences', () => {
    expect(filesMatching(/(localStorage|sessionStorage)\./)).toEqual(['src/db/reset.ts'])
  })
  it('ships no analytics or tracking packages', () => {
    const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as { dependencies: Record<string, string> }
    expect(Object.keys(dependencies).filter((d) => /analytics|sentry|gtag|segment|mixpanel|posthog|amplitude|hotjar|firebase|supabase|datadog|bugsnag/i.test(d))).toEqual([])
  })
  it('does not let the service worker keep other sites’ responses', () => {
    const sw = readFileSync('build/sw.js', 'utf8')
    expect(sw).toContain('url.origin !== scope.origin')
    expect(sw).not.toMatch(/https?:\/\//)
  })
})
