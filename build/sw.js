/*
 * Service worker. `__SHELL__`, `__CONTENT__` and `__VERSION__` are filled in at build time (build/pwa.ts).
 *
 * Privacy rules:
 * - Only the files listed at build time are ever cached. They are identical for every user.
 * - Cross-origin requests (Quran, hadith, audio hosts) are not intercepted or stored here.
 * - Nothing the user types is a request, so nothing personal can reach Cache Storage.
 */
const VERSION = '__VERSION__'
const SHELL = __SHELL__
/** path -> [revision, precache (1) or save on first use (0)] */
const CONTENT = __CONTENT__

const scope = new URL(self.registration.scope)
const SHELL_PREFIX = `rc-shell:${scope.pathname}:`
const SHELL_CACHE = SHELL_PREFIX + VERSION
const CONTENT_CACHE = `rc-content:${scope.pathname}`

const absolute = (path) => new URL(path, scope).href
const contentKey = (path) => `${absolute(path)}?v=${CONTENT[path][0]}`
const shellUrls = new Set(SHELL.map(absolute))

async function download(url) {
  const response = await fetch(url, { cache: 'reload', credentials: 'same-origin' })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE)
    await Promise.all(SHELL.map(async (path) => shell.put(absolute(path), await download(absolute(path)))))
    const content = await caches.open(CONTENT_CACHE)
    await Promise.all(Object.keys(CONTENT).filter((path) => CONTENT[path][1]).map(async (path) => {
      if (!(await content.match(contentKey(path)))) await content.put(contentKey(path), await download(absolute(path)))
    }))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(SHELL_PREFIX) && name !== SHELL_CACHE) await caches.delete(name)
    }
    const content = await caches.open(CONTENT_CACHE)
    const current = new Set(Object.keys(CONTENT).map(contentKey))
    for (const request of await content.keys()) if (!current.has(request.url)) await content.delete(request)
    await self.clients.claim()
  })())
})

// A new version waits until the user accepts it.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') void self.skipWaiting()
})

async function fromContent(path) {
  const cache = await caches.open(CONTENT_CACHE)
  const key = contentKey(path)
  const hit = await cache.match(key, { ignoreVary: true })
  if (hit) return hit
  const response = await fetch(absolute(path), { cache: 'no-cache' })
  // A full or blocked cache must not break reading while online.
  if (response.ok) await cache.put(key, response.clone()).catch(() => undefined)
  return response
}

async function fromShell(url, request) {
  const cache = await caches.open(SHELL_CACHE)
  return (await cache.match(url, { ignoreVary: true })) ?? fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  const path = url.pathname.slice(scope.pathname.length)
  if (request.mode === 'navigate') {
    // Routes live after "#", so the app is always the scope root.
    if (path === '' || path === 'index.html') event.respondWith(fromShell(scope.href, request))
    return
  }
  if (url.search) return
  if (Object.hasOwn(CONTENT, path)) event.respondWith(fromContent(path))
  else if (shellUrls.has(url.href)) event.respondWith(fromShell(url.href, request))
})
