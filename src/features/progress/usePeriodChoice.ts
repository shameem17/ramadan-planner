import { useSearchParams } from 'react-router'
import { useI18n } from '../../i18n'
import { ramadanStatus } from '../../lib/date'
import { useToday } from '../../lib/useToday'
import { usePreferences } from '../../stores/preferences'
import type { PeriodKind } from './analytics'

/** The chosen period lives in the address, so a reload and the report keep it. */
export function usePeriodChoice() {
  const { tx } = useI18n()
  const today = useToday()
  const offset = usePreferences((s) => s.hijriOffset)
  const [params, setParams] = useSearchParams()
  const inRamadan = ramadanStatus(today, offset).inRamadan
  const options: Array<{ value: PeriodKind; label: string }> = [
    ...(inRamadan ? [{ value: 'ramadan' as const, label: tx('এই রমজান', 'This Ramadan') }] : []),
    { value: 'previous', label: tx('গত রমজান', 'Last Ramadan') },
    { value: '7', label: tx('৭ দিন', '7 days') },
    { value: '30', label: tx('৩০ দিন', '30 days') },
  ]
  const kind = options.find((o) => o.value === params.get('period'))?.value ?? (inRamadan ? 'ramadan' : '30')
  const set = (patch: Record<string, string>) => setParams({ ...Object.fromEntries(params), ...patch }, { replace: true })
  return { kind, options, params, set, today, offset }
}
