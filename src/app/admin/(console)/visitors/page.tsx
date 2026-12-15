import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, Empty, ErrorNote, PageHeader, Tag } from '@/components/admin/ui'
import { getContent } from '@/content/products'
import { requireAdmin } from '@/lib/admin/auth'
import { listVisitors, VISITORS_PAGE_SIZE } from '@/lib/admin/data'
import { ago, num, place, shortId, sourceOf } from '@/lib/admin/format'
import { requestNow } from '@/lib/admin/range'

export const metadata: Metadata = { title: 'Visitors' }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function VisitorsPage({ searchParams }: PageProps<'/admin/visitors'>) {
  const sp = await searchParams
  const q = (one(sp.q) ?? '').slice(0, 80)
  const known = one(sp.known) === '1'
  const page = Math.max(0, Number(one(sp.page) ?? 0) || 0)
  const { supabase } = await requireAdmin()
  const [res, now] = await Promise.all([listVisitors(supabase, { page, q, known }), requestNow()])

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams()
    const next = { q: q || undefined, known: known ? '1' : undefined, page: page || undefined, ...patch }
    for (const [k, v] of Object.entries(next)) if (v !== undefined && v !== '' && v !== 0) params.set(k, String(v))
    const s = params.toString()
    return s ? `/admin/visitors?${s}` : '/admin/visitors'
  }

  return (
    <>
      <PageHeader title="Visitors" description="Every browser that visited, most recent first. Open one to see its full journey.">
        <form action="/admin/visitors" className="flex items-center gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search email, city, country or ID"
            className="admin-input !w-64 !py-1.5"
            aria-label="Search visitors"
          />
          {known && <input type="hidden" name="known" value="1" />}
          <button className="admin-btn admin-btn-ghost !py-1.5">Search</button>
        </form>
        <Link href={href({ known: known ? undefined : '1', page: undefined })} className="admin-btn admin-btn-ghost !py-1.5" aria-pressed={known}>
          {known ? '✓ ' : ''}With email
        </Link>
      </PageHeader>

      {res.error !== null ? (
        <ErrorNote message={res.error} />
      ) : (
        <Card padded={false}>
          {res.data.rows.length === 0 ? (
            <Empty>{q || known ? 'No visitors match.' : 'No visitors yet. Open the storefront in another browser to see yourself arrive.'}</Empty>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Visitor</th>
                    <th>Last seen</th>
                    <th>Location</th>
                    <th>Device</th>
                    <th>First source</th>
                    <th className="num">Visits</th>
                    <th className="num">Events</th>
                    <th>Segment</th>
                    <th>Most interested in</th>
                  </tr>
                </thead>
                <tbody>
                  {res.data.rows.map((v) => {
                    const top = v.profile?.top ? getContent(v.profile.top)?.name ?? v.profile.top : null
                    return (
                      <tr key={v.id}>
                        <td>
                          <Link href={`/admin/visitors/${v.id}`} className="font-medium text-ink hover:underline">
                            {v.email ?? <span className="font-mono text-[12px]">{shortId(v.id)}</span>}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap" title={v.last_seen}>
                          {ago(v.last_seen, now)}
                        </td>
                        <td className="whitespace-nowrap">{place(v)}</td>
                        <td className="whitespace-nowrap capitalize">{[v.device, v.browser].filter(Boolean).join(' · ') || '—'}</td>
                        <td className="max-w-[180px] truncate">{sourceOf(v)}</td>
                        <td className="num">{num(v.session_count)}</td>
                        <td className="num">{num(v.event_count)}</td>
                        <td>{v.profile?.segment ? <Tag>{v.profile.segment}</Tag> : '—'}</td>
                        <td className="max-w-[200px] truncate">{top ?? '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-[var(--viz-grid)] px-5 py-3 text-[12px] text-[var(--viz-ink-2)]">
            <span>
              {res.data.total
                ? `${num(page * VISITORS_PAGE_SIZE + 1)}–${num(Math.min(res.data.total, (page + 1) * VISITORS_PAGE_SIZE))} of ${num(res.data.total)}`
                : '0 visitors'}
            </span>
            <span className="flex gap-2">
              {page > 0 && (
                <Link href={href({ page: page - 1 })} className="admin-btn admin-btn-ghost !py-1">
                  ← Newer
                </Link>
              )}
              {(page + 1) * VISITORS_PAGE_SIZE < res.data.total && (
                <Link href={href({ page: page + 1 })} className="admin-btn admin-btn-ghost !py-1">
                  Older →
                </Link>
              )}
            </span>
          </div>
        </Card>
      )}
    </>
  )
}
