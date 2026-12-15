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
      description="How each piece is viewed, and how long people stay. Change price, status and featuring here — the storefront updates immediately."
    >
      <RangePicker value={range.key} path="/admin/products" />
    </PageHeader>
  )
  if (stats.error !== null) return (<>{header}<ErrorNote message={stats.error} /></>)

  const editable = new Map((rows.data ?? []).map((r) => [r.slug, r]))

  return (
    <>
      {header}
      {stats.data.length === 0 && <ErrorNote message="No products in the database yet. Run supabase/seed.sql." />}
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
