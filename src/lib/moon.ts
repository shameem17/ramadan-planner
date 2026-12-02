const SYNODIC_DAYS = 29.53

/**
 * SVG path of the lit part of the moon for a lunar day, centred on 0,0.
 * Illustrative (northern-hemisphere orientation), not an astronomical or sighting calculation.
 */
export function moonPath(day: number, r: number): { d: string; waning: boolean } {
  const phase = Math.min(Math.max(day / SYNODIC_DAYS, 0), 1)
  const waning = phase > 0.5
  const cos = Math.cos(2 * Math.PI * (waning ? 1 - phase : phase))
  const rx = +(Math.abs(cos) * r).toFixed(2)
  const sweep = cos > 0 ? 0 : 1
  return { d: `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${sweep} 0 ${-r}Z`, waning }
}
