import Link from 'next/link'
import type { ReactNode } from 'react'
import { RANGES, type RangeKey } from '@/lib/admin/range'

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="serif text-[34px] leading-none text-ink">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-[var(--viz-ink-2)]">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  )
}

/** Date-range presets. Scopes every figure on the page. */
export function RangePicker({ value, path, extra }: { value: RangeKey; path: string; extra?: Record<string, string> }) {
  return (
    <nav aria-label="Date range" className="inline-flex rounded-lg border border-ink/10 bg-white p-0.5">
      {RANGES.map((r) => {
        const params = new URLSearchParams({ ...extra, range: r.key })
        const active = r.key === value
        return (
          <Link
            key={r.key}
            href={`${path}?${params}`}
            aria-current={active ? 'true' : undefined}
            className={`rounded-md px-3 py-1.5 text-[13px] transition-colors ${
              active ? 'bg-ink font-medium text-white' : 'text-[var(--viz-ink-2)] hover:bg-[var(--viz-plane)] hover:text-ink'
            }`}
          >
            {r.key === '24h' ? '24h' : r.key}
          </Link>
        )
      })}
    </nav>
  )
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  padded = true,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  padded?: boolean
}) {
  return (
    <section className={`admin-card ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 px-5 pt-4">
          <div>
            {title && <h2 className="text-[14px] font-medium text-ink">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[12px] text-[var(--viz-ink-2)]">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={padded ? 'p-5' : 'pt-3'}>{children}</div>
    </section>
  )
}

export function Empty({ children = 'No data in this range yet.' }: { children?: ReactNode }) {
  return <p className="py-6 text-center text-[13px] text-[var(--viz-ink-2)]">{children}</p>
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="admin-card border-[var(--viz-bad)]/30 p-5 text-sm">
      <p className="font-medium text-[var(--viz-bad)]">Couldn’t load this data</p>
      <p className="mt-1 text-[var(--viz-ink-2)]">{message}</p>
      <p className="mt-3 text-[var(--viz-ink-2)]">
        If this is a new project, run <code className="rounded bg-[var(--viz-plane)] px-1">supabase/migrations</code> and{' '}
        <code className="rounded bg-[var(--viz-plane)] px-1">supabase/seed.sql</code> in the Supabase SQL editor.
      </p>
    </div>
  )
}

const STATUS: Record<string, { label: string; cls: string }> = {
  live: { label: 'Live', cls: 'bg-[#e4efe8] text-[#1f5e3a]' },
  waitlist: { label: 'Waitlist', cls: 'bg-[#f3eadf] text-[#6b4a1d]' },
  sold_out: { label: 'Sold out', cls: 'bg-[#eee] text-[#444]' },
  archived: { label: 'Archived', cls: 'bg-[#eee] text-[#666]' },
  paid: { label: 'Paid', cls: 'bg-[#e4efe8] text-[#1f5e3a]' },
  pending: { label: 'Pending', cls: 'bg-[#f3eadf] text-[#6b4a1d]' },
  refunded: { label: 'Refunded', cls: 'bg-[#eee] text-[#444]' },
  cancelled: { label: 'Cancelled', cls: 'bg-[#eee] text-[#666]' },
}

export function StatusPill({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, cls: 'bg-[#eee] text-[#444]' }
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>{s.label}</span>
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center truncate rounded border border-ink/10 bg-[var(--viz-plane)] px-1.5 py-0.5 text-[11px] text-ink/80">
      {children}
    </span>
  )
}
