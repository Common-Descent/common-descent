import { ProductEditor } from '@/components/admin/product-editor'
import type { Metadata } from 'next'
import { ProductStatsCard } from '@/components/admin/product-stats-card'
import { ErrorNote, PageHeader, RangePicker } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { getProductStats, listProductRows, type ProductStats } from '@/lib/admin/data'
import { resolveRange, type Range } from '@/lib/admin/range'

export const metadata: Metadata = { title: 'Products' }

function fillDays(daily: ProductStats['daily'], range: Range) {
  const byDay = new Map(daily.map((d) => [d.d, d.views]))
  const out: { d: string; v: number }[] = []
  const start = new Date(range.from)
  start.setUTCHours(0, 0, 0, 0)
  for (let t = start.getTime(); t <= range.now; t += 86400_000) {
    const d = new Date(t).toISOString().slice(0, 10)
    out.push({ d, v: byDay.get(d) ?? 0 })
  }
  return out
}

export default async function ProductsPage({ searchParams }: PageProps<'/admin/products'>) {
  const sp = await searchParams
  const range = await resolveRange(sp.range)
  const { supabase } = await requireAdmin()
  const [stats, rows] = await Promise.all([getProductStats(supabase, range), listProductRows(supabase)])

  const header = (
    <PageHeader
      title="Products"
      description="Manage previews, size counts and photography. Saving a public piece updates the collection."
    >
      <RangePicker value={range.key} path="/admin/products" />
    </PageHeader>
  )
  if (stats.error !== null)
    return (
      <>
        {header}
        <ErrorNote message={stats.error} />
      </>
    )

  const history = await supabase
    .from('inventory_history')
    .select('slug,previous,current_stock,changed_at,actor')
    .order('changed_at', { ascending: false })
    .limit(30)
  const counts = (v: Record<string, number>) =>
    Object.entries(v)
      .map(([s, n]) => s + ' × ' + n)
      .join(' · ') || 'Uncounted'
  const editable = new Map((rows.data ?? []).map((r) => [r.slug, r]))

  return (
    <>
      {header}
      <details className="admin-card mb-4 p-5">
        <summary className="cursor-pointer font-medium">+ Add a piece</summary>
        <div className="mt-5 max-w-lg">
          <ProductEditor />
        </div>
      </details>
      <details className="admin-card mb-5 p-5">
        <summary className="cursor-pointer">Recent stock changes</summary>
        {history.error ? (
          <ErrorNote message={history.error.message} />
        ) : history.data.length ? (
          history.data.map((h) => (
            <div key={h.changed_at + h.slug} className="mt-4 border-t border-ink/15 pt-3 text-sm">
              <b>{h.slug}</b> · {new Date(h.changed_at).toISOString().slice(0, 16).replace('T', ' ')} UTC · {h.actor}
              <p>
                {counts(h.previous)} → {counts(h.current_stock)}
              </p>
            </div>
          ))
        ) : (
          <p>No adjustments yet.</p>
        )}
      </details>
      {rows.error && <ErrorNote message={rows.error} />}
      <div className="space-y-4">
        {stats.data.map((p) => (
          <ProductStatsCard
            key={p.slug}
            p={p}
            daily={fillDays(p.daily, range)}
            row={editable.get(p.slug)}
            rowError={rows.error}
          />
        ))}
      </div>
    </>
  )
}
