import Image from 'next/image'
import Link from 'next/link'
import { ColumnChart } from '@/components/admin/column-chart'
import { RankedBars } from '@/components/admin/figures'
import { ProductEditor, type EditableProduct } from '@/components/admin/product-editor'
import { StatusPill } from '@/components/admin/ui'
import { getContent, SIZES } from '@/content/products'
import type { ProductStats } from '@/lib/admin/data'
import { duration, money, num, pct, ratio } from '@/lib/admin/format'

/** One product's analytics and management panel on /admin/products. */
export function ProductStatsCard({
  p,
  daily,
  row,
  rowError,
}: {
  p: ProductStats
  daily: { d: string; v: number }[]
  row?: EditableProduct
  rowError?: string | null
}) {
    const content = getContent(p.slug)
      const atcRate = ratio(p.atc_sessions, p.view_sessions)
    const tiles = [
      { l: 'Views', v: num(p.views) },
      { l: 'Viewers', v: num(p.viewers) },
      { l: 'Avg. view time', v: duration(p.avg_view_ms) },
      { l: 'Median view time', v: duration(p.median_view_ms) },
      { l: 'Total time viewed', v: duration(p.total_view_ms) },
      { l: 'Avg. scroll depth', v: `${p.avg_scroll}%` },
      { l: 'Added to bag', v: num(p.add_to_cart) },
      { l: 'Bag rate', v: pct(atcRate), hint: 'Viewing sessions that added this piece to the bag' },
      { l: 'Waitlist', v: `${num(p.waitlist)}`, sub: `${num(p.waitlist_total)} all time` },
      { l: 'Size guide opens', v: num(p.size_guide_opens) },
      { l: 'Units sold', v: num(p.units_sold) },
      { l: 'Revenue', v: money(p.revenue_cents) },
    ]
    const sizeRows = SIZES.map((s) => ({ key: s, label: s, value: p.sizes[s] ?? 0 }))
    const imageRows = (content?.images ?? []).map((img, i) => ({
      key: String(i),
      label: img.label,
      value: p.images[String(i)] ?? 0,
    }))
  return (
    <article key={p.slug} className="admin-card overflow-hidden">
      <header className="flex flex-wrap items-center gap-4 border-b border-[var(--viz-grid)] p-5">
        {content && (
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded bg-[var(--viz-plane)]">
            <Image src={content.images[0].src} alt="" fill sizes="80px" className="object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[16px] font-medium text-ink">{p.name}</h2>
            <StatusPill status={p.status} />
            {p.featured && <span className="text-[11px] text-[var(--viz-ink-2)]">★ Featured</span>}
          </div>
          <p className="mt-0.5 text-[12px] text-[var(--viz-ink-2)]">
            {p.style_code} · {p.colorway} · {money(p.price_cents)}
          </p>
        </div>
        <Link href={`/products/${p.slug}`} target="_blank" className="admin-btn admin-btn-ghost">
          View page ↗
        </Link>
      </header>

      <div className="grid gap-0 lg:grid-cols-12">
        <div className="space-y-6 p-5 lg:col-span-8">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4 xl:grid-cols-6">
            {tiles.map((t) => (
              <div key={t.l} title={t.hint}>
                <dt className="text-[12px] text-[var(--viz-ink-2)]">{t.l}</dt>
                <dd className="mt-0.5 text-[18px] font-semibold text-ink">
                  {t.v}
                  {t.sub && <span className="block text-[11px] font-normal text-[var(--viz-ink-2)]">{t.sub}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mb-3 text-[12px] text-[var(--viz-ink-2)]">Product page views per day</p>
            <ColumnChart data={daily} />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-3 text-[12px] text-[var(--viz-ink-2)]">Size demand (selected, bagged or waitlisted)</p>
              <RankedBars rows={sizeRows} empty="No size selections yet." />
            </div>
            <div>
              <p className="mb-3 text-[12px] text-[var(--viz-ink-2)]">Images viewed, in gallery order</p>
              <RankedBars rows={imageRows} empty="No image views yet." />
            </div>
          </div>
        </div>
        <div className="border-t border-[var(--viz-grid)] bg-[var(--viz-plane)]/50 p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          <p className="mb-4 text-[13px] font-medium text-ink">Manage</p>
          {row ? (
            <ProductEditor product={row} />
          ) : (
            <p className="text-[13px] text-[var(--viz-ink-2)]">{rowError ?? 'Not editable.'}</p>
          )}
        </div>
      </div>
    </article>
  )
}
