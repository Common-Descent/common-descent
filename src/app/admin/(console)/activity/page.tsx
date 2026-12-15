import type { Metadata } from 'next'
import Link from 'next/link'
import { AutoRefresh } from '@/components/admin/auto-refresh'
import { Card, Empty, ErrorNote, PageHeader } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { getActivity } from '@/lib/admin/data'
import { describe, eventLabel } from '@/lib/admin/describe'
import { ago, countryName, dateTime, shortId } from '@/lib/admin/format'
import { requestNow } from '@/lib/admin/range'
import { env } from '@/lib/env'

export const metadata: Metadata = { title: 'Live activity' }

const FILTERS = [
  { key: '', label: 'Everything' },
  { key: 'page_view', label: 'Page views' },
  { key: 'click', label: 'Clicks' },
  { key: 'image_view', label: 'Images' },
  { key: 'size_select', label: 'Sizes' },
  { key: 'add_to_cart', label: 'Bag' },
  { key: 'checkout_start', label: 'Checkout' },
  { key: 'waitlist_join', label: 'Waitlist' },
  { key: 'newsletter_join', label: 'List' },
  { key: 'purchase', label: 'Purchases' },
]

const ACCENT = new Set(['add_to_cart', 'checkout_start', 'purchase', 'waitlist_join', 'newsletter_join'])

export default async function ActivityPage({ searchParams }: PageProps<'/admin/activity'>) {
  const sp = await searchParams
  const raw = Array.isArray(sp.type) ? sp.type[0] : sp.type
  const type = FILTERS.some((f) => f.key === raw) ? raw || null : null
  const { supabase } = await requireAdmin()
  const [res, now] = await Promise.all([getActivity(supabase, type, 200), requestNow()])
  const tz = env.analyticsTimezone

  return (
    <>
      <PageHeader title="Live activity" description="The latest page views and actions across the storefront, as they happen.">
        <AutoRefresh />
      </PageHeader>

      <nav aria-label="Filter by type" className="mb-3 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const on = (type ?? '') === f.key
          return (
            <Link
              key={f.key || 'all'}
              href={f.key ? `/admin/activity?type=${f.key}` : '/admin/activity'}
              aria-current={on ? 'true' : undefined}
              className={`rounded-full border px-3 py-1 text-[12px] transition-colors ${
                on ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink/75 hover:border-ink/30'
              }`}
            >
              {f.label}
            </Link>
          )
        })}
      </nav>

      {res.error !== null ? (
        <ErrorNote message={res.error} />
      ) : (
        <Card padded={false}>
          {res.data.length === 0 ? (
            <Empty>Nothing yet. Activity appears here within a few seconds of happening.</Empty>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>What</th>
                    <th>Detail</th>
                    <th>Who</th>
                    <th>Where</th>
                  </tr>
                </thead>
                <tbody>
                  {res.data.map((item, i) => {
                    const d = describe(item)
                    return (
                      <tr key={`${item.at}-${item.type}-${i}`}>
                        <td className="whitespace-nowrap text-[var(--viz-ink-2)]" title={dateTime(item.at, tz, { second: '2-digit' })}>
                          {ago(item.at, now)}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 ${ACCENT.has(item.type) ? 'font-medium text-ink' : 'text-ink/80'}`}
                          >
                            <span
                              aria-hidden
                              className={`h-1.5 w-1.5 rounded-full ${ACCENT.has(item.type) ? 'bg-[var(--viz-accent)]' : 'bg-ink/30'}`}
                            />
                            {eventLabel(item.type)}
                          </span>
                        </td>
                        <td className="max-w-[420px]">
                          <span className="block truncate text-ink">{d.title}</span>
                          {d.detail && <span className="block truncate text-[12px] text-[var(--viz-ink-2)]">{d.detail}</span>}
                        </td>
                        <td className="whitespace-nowrap">
                          <Link href={`/admin/visitors/${item.visitor_id}`} className="hover:underline">
                            {item.email ?? <span className="font-mono text-[12px]">{shortId(item.visitor_id)}</span>}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap capitalize text-[var(--viz-ink-2)]">
                          {[item.country ? countryName(item.country) : null, item.device].filter(Boolean).join(' · ') || '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  )
}
