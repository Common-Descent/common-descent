'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { num } from '@/lib/admin/format'

type Point = { t: string; visitors: number; pageviews: number; product_views: number }
type Metric = 'visitors' | 'pageviews' | 'product_views'

const METRICS: { key: Metric; label: string }[] = [
  { key: 'visitors', label: 'Visitors' },
  { key: 'pageviews', label: 'Page views' },
  { key: 'product_views', label: 'Product views' },
]

const H = 220 // plot height
const AXIS = 28 // x-axis band, included in the container height
const PAD_L = 40
const PAD_R = 16
const PAD_T = 12

// Bucket timestamps are wall-clock times in the analytics timezone already.
const wall = (t: string) => new Date(/(Z|[+-]\d\d:?\d\d)$/.test(t) ? t : `${t}Z`)
const fmt = (t: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(wall(t))

function niceMax(v: number) {
  if (v <= 4) return 4
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * p
}

export function TrendChart({
  points,
  bucket,
  totals,
}: {
  points: Point[]
  bucket: 'hour' | 'day'
  totals: Record<Metric, number>
}) {
  const [metric, setMetric] = useState<Metric>('visitors')
  const [active, setActive] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const [width, setWidth] = useState(720)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const label = (t: string, long = false) =>
    bucket === 'hour'
      ? fmt(t, long ? { month: 'short', day: 'numeric', hour: 'numeric' } : { hour: 'numeric' })
      : fmt(t, long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' })

  const geo = useMemo(() => {
    const values = points.map((p) => p[metric])
    const max = niceMax(Math.max(0, ...values))
    const plotW = width - PAD_L - PAD_R
    const x = (i: number) => PAD_L + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW)
    const y = (v: number) => PAD_T + H - (v / max) * H
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[metric]).toFixed(1)}`).join('')
    const area = points.length
      ? `${line}L${x(points.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`
      : ''
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
    const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotW / 84))))
    const labels: number[] = []
    for (let i = 0; i < points.length; i += every) labels.push(i)
    const end = points.length - 1
    // The end label is right-anchored, so it needs a full step of clearance from its neighbour.
    if (labels.length > 1 && end - labels[labels.length - 1] < every) labels.pop()
    if (points.length && labels[labels.length - 1] !== end) labels.push(end)
    return { max, x, y, line, area, ticks, labels: new Set(labels), plotW }
  }, [points, metric, width])

  const pick = (clientX: number) => {
    const el = wrap.current
    if (!el || !points.length) return
    const rx = clientX - el.getBoundingClientRect().left
    const i = Math.round(((rx - PAD_L) / geo.plotW) * (points.length - 1))
    setActive(Math.min(points.length - 1, Math.max(0, i)))
  }

  const a = active !== null ? points[active] : null
  const last = points.length - 1

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 px-5">
        <div role="tablist" aria-label="Metric" className="flex gap-1">
          {METRICS.map((m) => (
            <button
              key={m.key}
              role="tab"
              aria-selected={metric === m.key}
              onClick={() => setMetric(m.key)}
              className={`rounded-md px-3 py-2 text-left transition-colors ${
                metric === m.key ? 'bg-[var(--viz-plane)]' : 'hover:bg-[var(--viz-plane)]/60'
              }`}
            >
              <span className="block text-[12px] text-[var(--viz-ink-2)]">{m.label}</span>
              <span className="block text-[20px] font-semibold leading-tight text-ink">{num(totals[m.key])}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setTable((v) => !v)} className="admin-btn admin-btn-ghost !py-1 text-[12px]" aria-pressed={table}>
          {table ? 'Chart' : 'Table'}
        </button>
      </div>

      {table ? (
        <div className="mt-3 max-h-[300px] overflow-auto px-2">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{bucket === 'hour' ? 'Hour' : 'Day'}</th>
                {METRICS.map((m) => (
                  <th key={m.key} className="num">
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.t}>
                  <td>{label(p.t, true)}</td>
                  {METRICS.map((m) => (
                    <td key={m.key} className="num">
                      {num(p[m.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={wrap}
          className="relative mt-2 select-none"
          style={{ height: H + PAD_T + AXIS }}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerLeave={() => setActive(null)}
        >
          <svg
            width={width}
            height={H + PAD_T + AXIS}
            role="img"
            aria-label={`${METRICS.find((m) => m.key === metric)!.label} per ${bucket}. Use arrow keys to read values.`}
            tabIndex={0}
            className="block outline-none focus-visible:ring-2 focus-visible:ring-[var(--viz-accent)]"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') setActive((i) => Math.min(last, (i ?? -1) + 1))
              else if (e.key === 'ArrowLeft') setActive((i) => Math.max(0, (i ?? last + 1) - 1))
              else if (e.key === 'Escape') setActive(null)
              else return
              e.preventDefault()
            }}
            onBlur={() => setActive(null)}
          >
            {geo.ticks.map((v) => (
              <g key={v}>
                <line
                  x1={PAD_L}
                  x2={width - PAD_R}
                  y1={geo.y(v)}
                  y2={geo.y(v)}
                  stroke={v === 0 ? 'var(--viz-axis)' : 'var(--viz-grid)'}
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
                <text x={PAD_L - 8} y={geo.y(v)} dy="0.32em" textAnchor="end" className="fill-[var(--viz-ink-2)] text-[11px] tabular-nums">
                  {num(v)}
                </text>
              </g>
            ))}
            {points.map((p, i) =>
              geo.labels.has(i) ? (
                <text
                  key={p.t}
                  x={geo.x(i)}
                  y={PAD_T + H + 18}
                  textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}
                  className="fill-[var(--viz-ink-2)] text-[11px]"
                >
                  {label(p.t)}
                </text>
              ) : null,
            )}
            <path d={geo.area} fill="var(--viz-accent-wash)" />
            <path d={geo.line} fill="none" stroke="var(--viz-accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {points.length > 0 && (
              <circle cx={geo.x(last)} cy={geo.y(points[last][metric])} r={4} fill="var(--viz-accent)" stroke="var(--viz-surface)" strokeWidth={2} />
            )}
            {a && active !== null && (
              <g>
                <line x1={geo.x(active)} x2={geo.x(active)} y1={PAD_T} y2={PAD_T + H} stroke="var(--viz-ink-2)" strokeWidth={1} />
                <circle cx={geo.x(active)} cy={geo.y(a[metric])} r={4.5} fill="var(--viz-accent)" stroke="var(--viz-surface)" strokeWidth={2} />
              </g>
            )}
          </svg>
          {a && active !== null && (
            <div
              role="status"
              className="pointer-events-none absolute top-1 z-10 min-w-[160px] rounded-md bg-ink px-3 py-2 text-white shadow-lg"
              style={{
                left: Math.min(Math.max(geo.x(active) + 12, 0), width - 176),
              }}
            >
              <p className="text-[11px] text-white/60">{label(a.t, true)}</p>
              {METRICS.map((m) => (
                <p key={m.key} className="mt-1 flex items-center gap-2 text-[12px]">
                  <span
                    aria-hidden
                    className="inline-block h-[2px] w-3 rounded"
                    style={{ background: m.key === metric ? '#8cc2a0' : 'rgb(255 255 255 / 0.25)' }}
                  />
                  <strong className="font-semibold tabular-nums">{num(a[m.key])}</strong>
                  <span className="text-white/60">{m.label.toLowerCase()}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
