import type { Metadata } from 'next'
import Link from 'next/link'
import { ConfirmButton } from '@/components/admin/confirm-button'
import { RankedBars, StatTile } from '@/components/admin/figures'
import { Card, Empty, ErrorNote, PageHeader, Tag } from '@/components/admin/ui'
import { SIZES } from '@/content/products'
import { requireAdmin } from '@/lib/admin/auth'
import { listProductRows, listWaitlist } from '@/lib/admin/data'

import { ago, num } from '@/lib/admin/format'
import { requestNow } from '@/lib/admin/range'
import { deleteWaitlistEntry } from '../../actions'

export const metadata: Metadata = { title: 'Waitlist' }

export default async function WaitlistPage({ searchParams }: PageProps<'/admin/waitlist'>) {
  const sp = await searchParams
  const raw = Array.isArray(sp.product) ? sp.product[0] : sp.product
  const { supabase } = await requireAdmin()
  const rowsResult = await listProductRows(supabase)
  if (rowsResult.error !== null) return <ErrorNote message={rowsResult.error} />
  const productName = (slug: string | null) => PRODUCTS.find((p) => p.slug === slug)?.name
  const PRODUCTS = rowsResult.data
  const filter = raw === 'opening' || raw === 'newsletter' || PRODUCTS.some((p) => p.slug === raw) ? raw : null

  const [all, now] = await Promise.all([listWaitlist(supabase), requestNow()])

  const exportHref = `/admin/waitlist/export${filter ? `?product=${filter}` : ''}`
  const header = (
    <PageHeader
      title="Waitlist"
      description="Everyone waiting for a piece, and everyone on the list for future chapters."
    >
      <a href={exportHref} className="admin-btn admin-btn-primary">
        Export CSV
      </a>
    </PageHeader>
  )
  if (all.error !== null)
    return (
      <>
        {header}
        <ErrorNote message={all.error} />
      </>
    )

  const rows = all.data
  const shown = filter
    ? rows.filter((r) =>
        filter === 'opening'
          ? r.source === 'checkout'
          : filter === 'newsletter'
            ? !r.product_slug && r.source !== 'checkout'
            : r.product_slug === filter,
      )
    : rows
  const week = rows.filter((r) => now - new Date(r.created_at).getTime() < 7 * 86400_000).length
  const emails = new Set(rows.map((r) => r.email)).size
  const byProduct = [
    ...PRODUCTS.map((p) => ({
      key: p.slug,
      label: p.name,
      value: rows.filter((r) => r.product_slug === p.slug).length,
      href: `/admin/waitlist?product=${p.slug}`,
    })),
    {
      key: 'opening',
      label: 'Checkout alerts',
      value: rows.filter((r) => r.source === 'checkout').length,
      href: '/admin/waitlist?product=opening',
    },
    {
      key: 'newsletter',
      label: 'The list (no product)',
      value: rows.filter((r) => !r.product_slug && r.source !== 'checkout').length,
      href: '/admin/waitlist?product=newsletter',
    },
  ]
  const sizeSource = filter && filter !== 'newsletter' ? shown : rows.filter((r) => r.product_slug)
  const bySize = SIZES.map((s) => ({ key: s, label: s, value: sizeSource.filter((r) => r.size === s).length }))

  const tabs = [
    { key: null as string | null, label: 'All' },
    ...byProduct.map((b) => ({ key: b.key, label: b.key === 'newsletter' ? 'The list' : b.label })),
  ]

  return (
    <>
      {header}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Signups" value={num(rows.length)} />
        <StatTile label="Unique emails" value={num(emails)} />
        <StatTile label="Joined this week" value={num(week)} />
        <StatTile label="Waiting for a size" value={num(rows.filter((r) => r.size).length)} />
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card title="By piece">
          <RankedBars rows={byProduct} empty="No signups yet." />
        </Card>
        <Card
          title="By size"
          subtitle={filter && filter !== 'newsletter' ? (productName(filter) ?? undefined) : 'All pieces'}
        >
          <RankedBars rows={bySize} empty="No sizes chosen yet." />
        </Card>
      </div>

      <nav aria-label="Filter" className="mb-3 mt-6 flex flex-wrap gap-1.5">
        {tabs.map((t) => {
          const on = (filter ?? null) === t.key
          return (
            <Link
              key={t.key ?? 'all'}
              href={t.key ? `/admin/waitlist?product=${t.key}` : '/admin/waitlist'}
              aria-current={on ? 'true' : undefined}
              className={`rounded-full border px-3 py-1 text-[12px] ${on ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white text-ink/75 hover:border-ink/30'}`}
            >
              {t.label}
            </Link>
          )
        })}
      </nav>

      <Card padded={false}>
        {shown.length === 0 ? (
          <Empty>No signups here yet.</Empty>
        ) : (
          <div className="overflow-x-auto px-2 pb-2">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Piece</th>
                  <th>Size</th>
                  <th>Joined from</th>
                  <th>When</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium text-ink">
                      {r.visitor_id ? (
                        <Link href={`/admin/visitors/${r.visitor_id}`} className="hover:underline">
                          {r.email}
                        </Link>
                      ) : (
                        r.email
                      )}
                    </td>
                    <td>
                      {r.source === 'checkout'
                        ? 'Checkout alert'
                        : (productName(r.product_slug) ?? <span className="text-[var(--viz-ink-2)]">The list</span>)}
                    </td>
                    <td>{r.size ?? '—'}</td>
                    <td>{r.source ? <Tag>{r.source}</Tag> : '—'}</td>
                    <td className="whitespace-nowrap text-[var(--viz-ink-2)]" title={r.created_at}>
                      {ago(r.created_at, now)}
                    </td>
                    <td className="text-right">
                      <form action={deleteWaitlistEntry}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton />
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
