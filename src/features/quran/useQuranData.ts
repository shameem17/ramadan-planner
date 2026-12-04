import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/schema'
import { setMeta } from '../../db/repo'
import { toDateKey } from '../../lib/date'
import { isRef, readKhatam, setProgress, type AyahRef } from './logic'

export function useLastRead(): AyahRef | undefined {
  const value = useLiveQuery(() => db.meta.get('lastRead'), [])?.value
  return isRef(value) ? value : undefined
}

/** `undefined` while loading, `null` when there is no plan. */
export const useKhatam = () => useLiveQuery(async () => readKhatam((await db.meta.get('khatam'))?.value), [])

export async function saveKhatamProgress(done: number) {
  await db.transaction('rw', db.meta, async () => {
    const plan = readKhatam((await db.meta.get('khatam'))?.value)
    if (plan) await setMeta('khatam', setProgress(plan, done, toDateKey(new Date())))
  })
}
