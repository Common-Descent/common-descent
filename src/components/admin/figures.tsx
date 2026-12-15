import type { ReactNode } from 'react'
import { num, pct, ratio } from '@/lib/admin/format'

/* Server-rendered figures: stat tiles, ranked bars (meter list), funnel.
   Hover/focus tooltips are CSS-only, and every value is printed, so nothing is
   gated behind hover. */

export function StatTile({
  label,
  value,
  current,
  previous,
  goodWhenUp = true,
  period,
  hint,
}: {
  label: string
  value: ReactNode
  current?: number
  previous?: number
  goodWhenUp?: boolean
  period?: string
  hint?: string
}) {
  let delta: ReactNode = null
  if (current !== undefined && previous !== undefined) {
    if (previous === 0 && current === 0) {
      delta = <span className="text-[var(--viz-ink-2)]">No change</span>
    } else if (previous === 0) {
      delta = <span className="text-[var(--viz-ink-2)]">New this period</span>
    } else {
      const change = (current - previous) / previous
      const up = change > 0
      const flat = Math.abs(change) < 0.005
      const good = flat ? null : up === goodWhenUp
      delta = (
        <span
          className={good === null ? 'text-[var(--viz-ink-2)]' : good ? 'text-[var(--viz-good)]' : 'text-[var(--viz-bad)]'}
        >
          <span aria-hidden>{flat ? '→' : up ? '↑' : '↓'}</span> {up ? '+' : ''}
          {(change * 100).toFixed(Math.abs(change) < 0.1 ? 1 : 0)}%
          <span className="text-[var(--viz-ink-2)]"> vs prev. {period}</span>
        </span>
      )
    }
  }
  return (
    <div className="admin-card p-4" title={hint}>
      <p className="text-[12px] text-[var(--viz-ink-2)]">{label}</p>
      <p className="mt-1.5 text-[26px] font-semibold leading-tight tracking-tight text-ink">{value}</p>
      {delta && <p className="mt-1 text-[12px]">{delta}</p>}
    </div>
  )
}

export type BarRow = { key: string; label: ReactNode; value: number; sub?: ReactNode; href?: string; tip?: string }

/** Meter list: name, bar, figure per row; one hue; largest first unless `ordered`. */
export function RankedBars({
  rows,
  total,
  format = num,
  max: maxOverride,
  empty = 'No data in this range yet.',
  limit,
}: {
  rows: BarRow[]
  total?: number
  format?: (n: number) => string
  max?: number
  empty?: string
  limit?: number
}) {
  if (!rows.length) return <p className="py-4 text-[13px] text-[var(--viz-ink-2)]">{empty}</p>
  const shown = limit ? rows.slice(0, limit) : rows
  const max = maxOverride ?? Math.max(1, ...shown.map((r) => r.value))
  const sum = total ?? rows.reduce((a, r) => a + r.value, 0)
  return (
    <ul className="space-y-2.5">
      {shown.map((r) => {
        const w = Math.max(r.value > 0 ? 1.5 : 0, (r.value / max) * 100)
        const share = sum > 0 ? pct(r.value / sum) : '—'
        const Name = r.href ? 'a' : 'span'
        return (
          <li key={r.key} className="group relative" tabIndex={r.href ? undefined : 0}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <Name {...(r.href ? { href: r.href } : {})} className={`min-w-0 truncate text-ink ${r.href ? 'hover:underline' : ''}`}>
                {r.label}
              </Name>
              <span className="shrink-0 tabular-nums text-ink">
                {format(r.value)}
                {r.sub && <span className="ml-2 text-[12px] text-[var(--viz-ink-2)]">{r.sub}</span>}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-r-[4px] bg-[var(--viz-track)]/60">
              <div
                className="h-2 rounded-r-[4px] bg-[var(--viz-accent)] transition-[filter] group-hover:brightness-110"
                style={{ width: `${w}%` }}
              />
            </div>
            <span
              role="tooltip"
              className="pointer-events-none absolute -top-1 right-0 z-10 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-white shadow-lg group-hover:block group-focus-within:block group-focus:block"
            >
              <strong className="font-semibold">{format(r.value)}</strong> · {share} of total{r.tip ? ` · ${r.tip}` : ''}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

const RAMP = ['var(--viz-ramp-1)', 'var(--viz-ramp-2)', 'var(--viz-ramp-3)', 'var(--viz-ramp-4)', 'var(--viz-ramp-5)']

/** Ordered stages, ordinal single-hue ramp, step conversion beside each stage. */
export function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const top = Math.max(1, steps[0]?.value ?? 0)
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const prev = i > 0 ? steps[i - 1].value : null
        const w = Math.max(s.value > 0 ? 1 : 0, (s.value / top) * 100)
        return (
          <li key={s.label} className="group relative grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-4" tabIndex={0}>
            <div className="text-[13px]">
              <p className="truncate text-ink">{s.label}</p>
              <p className="text-[12px] text-[var(--viz-ink-2)]">
                {prev === null ? 'All sessions' : `${pct(ratio(s.value, prev))} of previous`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-5 flex-1">
                <div
                  className="h-5 rounded-r-[4px] transition-[filter] group-hover:brightness-110"
                  style={{ width: `${w}%`, background: RAMP[Math.min(i, RAMP.length - 1)] }}
                />
              </div>
              <span className="w-14 shrink-0 text-right text-[13px] tabular-nums text-ink">{num(s.value)}</span>
            </div>
            <span
              role="tooltip"
              className="pointer-events-none absolute -top-7 right-0 z-10 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-white group-hover:block group-focus:block"
            >
              <strong>{num(s.value)}</strong> {s.label.toLowerCase()} · {pct(ratio(s.value, top))} of sessions
            </span>
          </li>
        )
      })}
    </ol>
  )
}
