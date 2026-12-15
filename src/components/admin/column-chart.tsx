'use client'

import { useState } from 'react'
import { num } from '@/lib/admin/format'

/** Sit the readout over the hovered column, kept inside the figure at either end. */
function tipPosition(i: number, n: number) {
  const centre = (i + 0.5) / n
  if (centre < 0.15) return { left: `${(i / n) * 100}%` }
  if (centre > 0.85) return { left: `${((i + 1) / n) * 100}%`, transform: 'translateX(-100%)' }
  return { left: `${centre * 100}%`, transform: 'translateX(-50%)' }
}

/** Compact daily columns, one hue, per-bar hover/focus readout. */
export function ColumnChart({
  data,
  label = 'views',
  height = 64,
}: {
  data: { d: string; v: number }[]
  label?: string
  height?: number
}) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((p) => p.v))
  const day = (d: string, o: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(new Date(`${d}T00:00:00Z`))
  const a = active !== null ? data[active] : null
  const total = data.reduce((s, p) => s + p.v, 0)

  return (
    <figure className="relative" aria-label={`Daily ${label}: ${num(total)} in total`}>
      <div className="flex items-end gap-[2px]" style={{ height }} onPointerLeave={() => setActive(null)}>
        {data.map((p, i) => (
          <button
            key={p.d}
            type="button"
            className="group relative flex h-full min-w-0 flex-1 items-end outline-none"
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            aria-label={`${day(p.d)}: ${num(p.v)} ${label}`}
          >
            <span
              className="block w-full max-w-6 rounded-t-[3px] bg-[var(--viz-accent)] transition-[filter] group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-[var(--viz-accent)]/40"
              style={{ height: p.v > 0 ? `${Math.max(4, (p.v / max) * 100)}%` : 1, opacity: p.v > 0 ? 1 : 0.25 }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between border-t border-[var(--viz-axis)] pt-1 text-[11px] text-[var(--viz-ink-2)]">
        <span>{data[0] ? day(data[0].d) : ''}</span>
        <span>{data.length ? day(data[data.length - 1].d) : ''}</span>
      </div>
      {a && active !== null && (
        <div
          className="pointer-events-none absolute -top-9 z-10 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-white"
          style={tipPosition(active, data.length)}
        >
          <strong className="font-semibold">{num(a.v)}</strong> {label} · {day(a.d, { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      )}
    </figure>
  )
}
