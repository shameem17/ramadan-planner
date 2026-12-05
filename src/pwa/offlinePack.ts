import { forgetLoaded, loadAllHadith, loadIndex } from '../services/hadeethenc'

/** The encyclopedia text files that are not saved at install time. */
const chunkUrls = async () => [...new Set((await loadIndex()).items.map((i) => i.chunk))].map((n) => new URL(`./content/hadeethenc/${n}.json`, document.baseURI).pathname)

async function contentCache() {
  if (!('caches' in window)) return null
  const name = (await caches.keys()).find((n) => n.startsWith('rc-content:'))
  return name ? caches.open(name) : null
}

/** Counts what is really in Cache Storage; nothing is assumed from a past download. */
export async function hadithPackStatus() {
  const cache = await contentCache()
  const urls = await chunkUrls()
  const saved = new Set((await cache?.keys())?.map((r) => new URL(r.url).pathname))
  return { saved: urls.filter((u) => saved.has(u)).length, total: urls.length }
}

/** Reading every file once lets the service worker store it. */
export async function downloadHadithPack() {
  forgetLoaded()
  await loadAllHadith()
  const status = await hadithPackStatus()
  if (status.saved < status.total) throw new Error('not all files were saved')
}

/** Removes the saved-on-use files, which reflect what this person has read. */
export async function removeHadithPack() {
  const cache = await contentCache()
  if (!cache) return
  for (const request of await cache.keys()) {
    if (/\/content\/hadeethenc\/\d+\.json$/.test(new URL(request.url).pathname)) await cache.delete(request)
  }
}
