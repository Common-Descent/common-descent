import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RankedBars, StatTile } from '@/components/admin/figures'
import { Card, Empty, ErrorNote, StatusPill, Tag } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { getVisitor, type TimelineItem } from '@/lib/admin/data'
import { describe, eventLabel, productName } from '@/lib/admin/describe'
import { ago, dateTime, duration, money, num, place, shortId, sourceOf } from '@/lib/admin/format'
import { requestNow } from '@/lib/admin/range'
import { env } from '@/lib/env'

export const metadata: Metadata = { title: 'Visitor' }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const DOT: Record<string, string> = {
  page_view: 'bg-ink/30',
  add_to_cart: 'bg-[var(--viz-accent)]',
  checkout_start: 'bg-[var(--viz-accent)]',
  purchase: 'bg-[var(--viz-accent)]',
  waitlist_join: 'bg-[var(--viz-ramp-4)]',
  newsletter_join: 'bg-[var(--viz-ramp-4)]',
}

export default async function VisitorPage({ params }: PageProps<'/admin/visitors/[id]'>) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  const { supabase } = await requireAdmin()
  const [res, now] = await Promise.all([getVisitor(supabase, id), requestNow()])
  if (res.error !== null) return <ErrorNote message={res.error} />
  const { visitor: v, sessions, timeline, products, waitlist, orders } = res.data
  if (!v) notFound()

  const tz = env.analyticsTimezone
  const productMs = products.reduce((s, p) => s + Number(p.total_ms ?? 0), 0)
  const affinities = Object.entries(v.profile?.products ?? {})
    .map(([slug, score]) => ({ key: slug, label: productName(slug) ?? slug, value: Math.round(Number(score) * 10) / 10 }))
    .sort((a, b) => b.value - a.value)

  // Group the timeline by session, newest first.
  const bySession = new Map<string, TimelineItem[]>()
  for (const item of timeline) {
    const key = item.session_id ?? 'unknown'
    if (!bySession.has(key)) bySession.set(key, [])
    bySession.get(key)!.push(item)
  }
  const sessionMeta = new Map(sessions.map((s) => [s.id, s]))

  return (
    <>
      <Link href="/admin/visitors" className="text-[12px] text-[var(--viz-ink-2)] hover:text-ink">
        ← All visitors
      </Link>
      <header className="mt-3 flex flex-col gap-2 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="serif text-[34px] leading-none text-ink">{v.email ?? 'Anonymous visitor'}</h1>
          <p className="mt-2 text-sm text-[var(--viz-ink-2)]">
            <span className="font-mono text-[12px]">{shortId(v.id)}</span> · {place(v)} ·{' '}
            <span className="capitalize">{[v.device, v.browser, v.os].filter(Boolean).join(' · ') || 'Unknown device'}</span>
          </p>
        </div>
        <p className="text-[12px] text-[var(--viz-ink-2)]">
          First seen {dateTime(v.first_seen, tz)} · Last seen {ago(v.last_seen, now)}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatTile label="Visits" value={num(v.session_count)} />
        <StatTile label="Events" value={num(v.event_count)} />
        <StatTile label="Time on product pages" value={duration(productMs)} />
        <StatTile label="Segment" value={<span className="text-[20px] capitalize">{v.profile?.segment ?? '—'}</span>} />
        <StatTile label="Size" value={v.profile?.size ?? '—'} hint="Last size this visitor selected" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-12">
        <Card className="lg:col-span-8" title="Journey" subtitle="Every page and action, grouped by visit" padded={false}>
          {timeline.length === 0 ? (
            <Empty>No activity recorded.</Empty>
          ) : (
            <div className="divide-y divide-[var(--viz-grid)]">
              {[...bySession.entries()].map(([sid, items]) => {
                const s = sessionMeta.get(sid)
                return (
                  <section key={sid} className="px-5 py-4">
                    <p className="text-[12px] text-[var(--viz-ink-2)]">
                      <strong className="font-medium text-ink">{s ? dateTime(s.started_at, tz) : 'Visit'}</strong>
                      {s && (
                        <>
                          {' '}
                          · from {s.utm_source ? [s.utm_source, s.utm_campaign].filter(Boolean).join(' / ') : s.referrer_host || 'Direct'} · landed on{' '}
                          {s.landing_path ?? '/'} · {num(s.page_views)} pages
                        </>
                      )}
                    </p>
                    <ol className="mt-3 space-y-2">
                      {items.map((item, i) => {
                        const d = describe(item)
                        return (
                          <li key={`${item.at}-${i}`} className="grid grid-cols-[4.5rem_0.75rem_minmax(0,1fr)] items-baseline gap-2 text-[13px]">
                            <span className="text-right text-[12px] tabular-nums text-[var(--viz-ink-2)]">
                              {dateTime(item.at, tz, { month: undefined, day: undefined })}
                            </span>
                            <span className={`mt-1 inline-block h-2 w-2 rounded-full ${DOT[item.type] ?? 'bg-ink/50'}`} aria-hidden />
                            <span className="min-w-0">
                              <span className="text-[var(--viz-ink-2)]">{eventLabel(item.type)}</span>{' '}
                              <span className="text-ink">{d.title}</span>
                              {d.detail && <span className="ml-2 text-[12px] text-[var(--viz-ink-2)]">{d.detail}</span>}
                            </span>
                          </li>
                        )
                      })}
                    </ol>
                  </section>
                )
              })}
            </div>
          )}
        </Card>

        <div className="space-y-3 lg:col-span-4">
          <Card title="Time spent per product">
            <RankedBars
              format={duration}
              rows={products.map((p) => ({ key: p.slug, label: productName(p.slug) ?? p.slug, value: Number(p.total_ms ?? 0), tip: `${num(p.views)} views` }))}
              empty="No product pages viewed."
            />
          </Card>
          <Card title="Interest profile" subtitle="What the storefront has learned (decays over time)">
            <RankedBars rows={affinities} format={(n) => n.toFixed(1)} empty="No interests yet." />
            {(v.profile?.cart?.length || v.profile?.waitlist?.length) ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {v.profile?.cart?.map((s) => <Tag key={`c-${s}`}>In bag: {productName(s)}</Tag>)}
                {v.profile?.waitlist?.map((s) => <Tag key={`w-${s}`}>Waitlisted: {productName(s)}</Tag>)}
              </div>
            ) : null}
          </Card>
          <Card title="Acquisition">
            <dl className="space-y-2 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--viz-ink-2)]">First source</dt>
                <dd className="truncate text-right">{sourceOf(v)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--viz-ink-2)]">Landing page</dt>
                <dd className="truncate text-right">{v.first_landing ?? '—'}</dd>
              </div>
              {v.first_utm && Object.keys(v.first_utm).length > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--viz-ink-2)]">Campaign tags</dt>
                  <dd className="text-right">
                    {Object.entries(v.first_utm).map(([k, val]) => (
                      <span key={k} className="block">
                        {k}: {val}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
          {waitlist.length > 0 && (
            <Card title="Waitlist">
              <ul className="space-y-2 text-[13px]">
                {waitlist.map((w) => (
                  <li key={w.id} className="flex justify-between gap-3">
                    <span>
                      {productName(w.product_slug) ?? 'The list'}
                      {w.size ? ` · ${w.size}` : ''}
                    </span>
                    <span className="text-[var(--viz-ink-2)]">{dateTime(w.created_at, tz)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {orders.length > 0 && (
            <Card title="Orders">
              <ul className="space-y-2 text-[13px]">
                {orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3">
                    <span>
                      {money(o.amount_cents, o.currency.toUpperCase())} <StatusPill status={o.status} />
                    </span>
                    <span className="text-[var(--viz-ink-2)]">{dateTime(o.created_at, tz)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
