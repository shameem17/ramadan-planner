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

export class HttpError extends Error {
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

export interface DownloadOptions { signal: AbortSignal; onProgress: (received: number, total: number) => void }

/**
 * Fetches one public file (a recitation) into memory so the person can save it. Nothing is kept by
 * the app: it is not cached, and no personal data is sent. `total` is 0 when the size is unknown.
 */
export async function downloadFile(url: string, { signal, onProgress }: DownloadOptions): Promise<Blob> {
  const res = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!res.ok) throw new HttpError(res.status)
  const total = Number(res.headers.get('content-length')) || 0
  if (!res.body) return res.blob()
  const reader = res.body.getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value as Uint8Array<ArrayBuffer>)
    received += value.length
    onProgress(received, total)
  }
  return new Blob(parts, { type: res.headers.get('content-type') ?? 'audio/mpeg' })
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

/** Every saved item whose key starts with `prefix`. */
export const cachedEntries = (prefix: string) => cache.items.where('key').startsWith(prefix).toArray().catch(() => [] as Array<{ key: string; value: unknown }>)

export const cachedKeys = () => cache.items.toCollection().primaryKeys().catch(() => [] as string[])
export const clearContentCache = () => cache.items.clear()
