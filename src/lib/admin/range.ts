import 'server-only'
import { io } from 'next/cache'

export const RANGES = [
  { key: '24h', label: '24 hours', ms: 24 * 3600_000 },
  { key: '7d', label: '7 days', ms: 7 * 86400_000 },
  { key: '30d', label: '30 days', ms: 30 * 86400_000 },
  { key: '90d', label: '90 days', ms: 90 * 86400_000 },
] as const

export type RangeKey = (typeof RANGES)[number]['key']

export type Range = { key: RangeKey; label: string; from: string; to: string; now: number }

export function rangeKey(value: string | string[] | undefined): RangeKey {
  const v = Array.isArray(value) ? value[0] : value
  return (RANGES.find((r) => r.key === v)?.key ?? '7d') as RangeKey
}

/** Resolve a preset against the current time. Request-time only. */
export async function resolveRange(value: string | string[] | undefined): Promise<Range> {
  await io()
  const preset = RANGES.find((r) => r.key === rangeKey(value))!
  const now = Date.now()
  return {
    key: preset.key,
    label: preset.label,
    from: new Date(now - preset.ms).toISOString(),
    to: new Date(now + 60_000).toISOString(),
    now,
  }
}

/** The current time, read at request time. */
export async function requestNow(): Promise<number> {
  await io()
  return Date.now()
}
