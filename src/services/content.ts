import Dexie, { type EntityTable } from 'dexie'

/** Disposable cache of public content, kept apart from personal data. */
export const cache = new Dexie('ramadan-content') as Dexie & { items: EntityTable<{ key: string; value: unknown }, 'key'> }
cache.version(1).stores({ items: '&key' })

/** One retry for network failures and server errors; other statuses fail at once. */
export async function fetchJson(url: string): Promise<unknown> {
  try {
    return await request(url)
  } catch (error) {
    // A retry cannot help without a network or for a client error.
    if (!navigator.onLine || (error instanceof HttpError && error.status < 500)) throw error
    return request(url)
  }
}

class HttpError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`HTTP ${status}`)
    this.status = status
  }
}

async function request(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000), credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!res.ok) throw new HttpError(res.status)
  return res.json()
}

export const bundled = (path: string) => fetchJson(`./content/${path}`)

/** Cache first; otherwise try each loader in turn. Loaders must throw on a malformed response. */
export async function cached<T>(key: string, loaders: Array<() => Promise<T>>): Promise<T> {
  const hit = await cache.items.get(key).catch(() => undefined)
  if (hit) return hit.value as T
  let failure: unknown
  for (const load of loaders) {
    try {
      const value = await load()
      await cache.items.put({ key, value }).catch(() => undefined)
      return value
    } catch (error) {
      failure = error
    }
  }
  throw failure
}

export const cachedKeys = () => cache.items.toCollection().primaryKeys().catch(() => [] as string[])
export const clearContentCache = () => cache.items.clear()
