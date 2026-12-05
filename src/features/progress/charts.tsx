import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useI18n } from '../../i18n'
import { DataTable, Legend } from './parts'

export interface Series { key: string; label: string; color: string; swatch: string }
export const SALAH_SERIES = [
  { key: 'jamaah', color: 'var(--series-1)', swatch: 'bg-(--series-1)' },
  { key: 'onTime', color: 'var(--series-2)', swatch: 'bg-(--series-2)' },
  { key: 'qada', color: 'var(--series-3)', swatch: 'bg-(--series-3)' },
] as const

const tick = { fill: 'var(--muted)', fontSize: 12 }
const tooltip = { cursor: { fill: 'var(--sunken)' }, contentStyle: { background: 'var(--surface)', border: '1px solid var(--edge)', borderRadius: 4, color: 'var(--ink)' }, itemStyle: { color: 'var(--ink)' } }

interface Props {
  title: string
  /** One sentence stating what the chart shows, read aloud in place of the picture. */
  summary: string
  data: Array<Record<string, string | number>>
  series: Series[]
  xLabel: (key: string) => string
  xTitle: string
  rowLabel?: (key: string) => string
  yMax?: number
  height?: string
}

function Frame({ title, summary, data, series, xLabel, xTitle, rowLabel = xLabel, height = 'h-60', style, children }: Props & { style?: React.CSSProperties; children: React.ReactElement }) {
  const { num } = useI18n()
  return (
    <figure className="min-w-0">
      <figcaption className="mb-1 font-semibold">{title}</figcaption>
      {series.length > 1 && <Legend marks={series.map((s) => ({ key: s.key, label: s.label, className: s.swatch }))} />}
      <div className={height} style={style} role="img" aria-label={summary}>
        <ResponsiveContainer initialDimension={{ width: 320, height: 240 }}>{children}</ResponsiveContainer>
      </div>
      <DataTable caption={title} head={[xTitle, ...series.map((s) => s.label)]} rows={data.map((d) => [rowLabel(String(d.x)), ...series.map((s) => num(Number(d[s.key] ?? 0)))])} />
    </figure>
  )
}

/** Vertical bars over days; two or more series are stacked. */
export function DayBars(props: Props) {
  const { num } = useI18n()
  const { data, series, xLabel, rowLabel = xLabel, yMax } = props
  return (
    <Frame {...props}>
      <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -20 }} accessibilityLayer={false}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="x" tickFormatter={xLabel} tick={tick} tickLine={false} stroke="var(--edge)" minTickGap={8} />
        <YAxis allowDecimals={false} domain={[0, yMax ?? 'auto']} tickFormatter={num} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltip} labelFormatter={(v) => rowLabel(String(v))} formatter={(v, name) => [num(Number(v)), name]} />
        {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} stackId="a" fill={s.color} stroke="var(--bg)" strokeWidth={series.length > 1 ? 1 : 0} maxBarSize={24} isAnimationActive={false} />)}
      </BarChart>
    </Frame>
  )
}

/** Horizontal bars for named things (prayers, kinds of worship). */
export function NameBars(props: Omit<Props, 'height'>) {
  const { num } = useI18n()
  const { data, series, xLabel, yMax } = props
  return (
    <Frame {...props} height="" style={{ height: data.length * 34 + 36 }}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 0 }} accessibilityLayer={false}>
        <CartesianGrid horizontal={false} stroke="var(--line)" />
        <XAxis type="number" allowDecimals={false} domain={[0, yMax ?? 'auto']} tickFormatter={num} tick={tick} tickLine={false} stroke="var(--edge)" />
        <YAxis type="category" dataKey="x" tickFormatter={xLabel} width={112} interval={0} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltip} labelFormatter={(v) => xLabel(String(v))} formatter={(v, name) => [num(Number(v)), name]} />
        {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} stackId="a" fill={s.color} stroke="var(--bg)" strokeWidth={series.length > 1 ? 1 : 0} barSize={16} isAnimationActive={false} />)}
      </BarChart>
    </Frame>
  )
}

export function TotalArea(props: Props) {
  const { num } = useI18n()
  const { data, series, xLabel, rowLabel = xLabel } = props
  const s = series[0]!
  return (
    <Frame {...props}>
      <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} accessibilityLayer={false}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="x" tickFormatter={xLabel} tick={tick} tickLine={false} stroke="var(--edge)" minTickGap={8} />
        <YAxis allowDecimals={false} tickFormatter={num} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltip} cursor={{ stroke: 'var(--edge)' }} labelFormatter={(v) => rowLabel(String(v))} formatter={(v, name) => [num(Number(v)), name]} />
        <Area dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} fill={s.color} fillOpacity={0.12} isAnimationActive={false} />
      </AreaChart>
    </Frame>
  )
}
