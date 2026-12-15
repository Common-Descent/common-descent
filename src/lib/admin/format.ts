/** Formatting shared by admin server and client components. */

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en-US')

/** 1,284 under 10,000; 12.9K above. */
export function num(n: number | null | undefined): string {
  const v = Number(n ?? 0)
  return Math.abs(v) < 10_000 ? full.format(Math.round(v)) : compact.format(v)
}

export function pct(ratio: number | null | undefined, digits = 1): string {
  const v = Number(ratio ?? 0)
  if (!Number.isFinite(v)) return '—'
  return `${(v * 100).toFixed(v === 0 || v >= 0.995 ? 0 : digits)}%`
}

export function ratio(a: number, b: number): number {
  return b > 0 ? a / b : 0
}

/** 850 ms → "0.9s", 74 000 → "1m 14s", 4 000 000 → "1h 7m". */
export function duration(ms: number | null | undefined): string {
  const v = Math.max(0, Number(ms ?? 0))
  if (v === 0) return '0s'
  if (v < 10_000) return `${(v / 1000).toFixed(1)}s`
  const s = Math.round(v / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, '0')}s`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

export function money(cents: number | null | undefined, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(
    Number(cents ?? 0) / 100,
  )
}

export function dateTime(iso: string | null | undefined, tz: string, opts?: Intl.DateTimeFormatOptions): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    ...opts,
  }).format(new Date(iso))
}

/** "just now", "4m ago", "3h ago", "2d ago" relative to `now`. */
export function ago(iso: string | null | undefined, now: number): string {
  if (!iso) return '—'
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (s < 45) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 48) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export function shortId(id: string | null | undefined): string {
  return id ? id.slice(0, 8) : '—'
}

const REGION = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null

export function countryName(code: string | null | undefined): string {
  if (!code || code === '—') return 'Unknown'
  try {
    return REGION?.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export function place(v: { city?: string | null; region?: string | null; country?: string | null }): string {
  const parts = [v.city ? safeDecode(v.city) : null, v.country ? countryName(v.country) : null].filter(Boolean)
  return parts.length ? parts.join(', ') : 'Unknown'
}

/** Where a visitor first came from: campaign tags, else referring site, else Direct. */
export function sourceOf(v: { first_utm?: Record<string, string> | null; first_referrer?: string | null }) {
  const utm = v.first_utm ?? {}
  if (utm.source || utm.campaign) return [utm.source, utm.campaign].filter(Boolean).join(' / ')
  if (v.first_referrer) {
    try {
      return new URL(v.first_referrer).hostname.replace(/^www\./, '')
    } catch {
      return v.first_referrer
    }
  }
  return 'Direct'
}
