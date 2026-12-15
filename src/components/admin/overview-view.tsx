import { Funnel, RankedBars, StatTile } from '@/components/admin/figures'
import { TrendChart } from '@/components/admin/trend-chart'
import { Card, Empty } from '@/components/admin/ui'
import { getContent } from '@/content/products'
import { EVENT_LABELS } from '@/lib/analytics/events'
import type { Overview } from '@/lib/admin/data'
import { countryName, duration, money, num, pct } from '@/lib/admin/format'

function pageName(path: string) {
  if (path === '/') return 'Home'
  const m = path.match(/^\/products\/([^/]+)/)
  if (m) return getContent(m[1])?.name ?? path
  return path
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** The overview dashboard body, rendered from one admin_overview() result. */
export function OverviewView({ data, period }: { data: Overview; period: string }) {
  const res = { data }
  const { kpis: k, previous: p, series, funnel } = data

  return (
    <>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatTile label="Visitors" value={num(k.visitors)} current={k.visitors} previous={p.visitors} period={period} />
        <StatTile label="New visitors" value={num(k.new_visitors)} current={k.new_visitors} previous={p.new_visitors} period={period} />
        <StatTile label="Sessions" value={num(k.sessions)} current={k.sessions} previous={p.sessions} period={period} />
        <StatTile
          label="Avg. session"
          value={duration(k.avg_session_ms)}
          current={k.avg_session_ms}
          previous={p.avg_session_ms}
          period={period}
        />
        <StatTile
          label="Bounce rate"
          value={pct(k.bounce_rate)}
          current={k.bounce_rate}
          previous={p.bounce_rate}
          goodWhenUp={false}
          period={period}
          hint="Sessions with a single page view"
        />
      </div>

      <Card className="mt-3" padded={false}>
        <div className="pb-4">
          {series.length ? (
            <TrendChart
              points={series}
              bucket={res.data.range.bucket}
              totals={{ visitors: k.visitors, pageviews: k.pageviews, product_views: k.product_views }}
            />
          ) : (
            <Empty />
          )}
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Product views" value={num(k.product_views)} current={k.product_views} previous={p.product_views} period={period} />
        <StatTile
          label="Avg. product view time"
          value={duration(k.avg_product_view_ms)}
          current={k.avg_product_view_ms}
          previous={p.avg_product_view_ms}
          period={period}
          hint="Active time on a product page: tab visible, visitor not idle"
        />
        <StatTile label="Added to bag" value={num(k.add_to_cart)} current={k.add_to_cart} previous={p.add_to_cart} period={period} />
        <StatTile label="Waitlist joins" value={num(k.waitlist)} current={k.waitlist} previous={p.waitlist} period={period} />
        <StatTile label="Purchases" value={num(k.purchases)} current={k.purchases} previous={p.purchases} period={period} />
        <StatTile label="Revenue" value={money(k.revenue_cents)} current={k.revenue_cents} previous={p.revenue_cents} period={period} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-12">
        <Card className="lg:col-span-7" title="Conversion funnel" subtitle="Sessions reaching each step">
          <Funnel
            steps={[
              { label: 'Sessions', value: funnel.sessions },
              { label: 'Viewed a product', value: funnel.viewed_product },
              { label: 'Added to bag', value: funnel.added_to_cart },
              { label: 'Started checkout', value: funnel.checkout },
              { label: 'Purchased', value: funnel.purchased },
            ]}
          />
        </Card>
        <Card className="lg:col-span-5" title="Sources" subtitle="Sessions by referring site">
          <RankedBars rows={res.data.referrers.map((r) => ({ key: r.name, label: r.name, value: r.sessions }))} />
        </Card>
      </div>

      <Card className="mt-3" title="Top pages" subtitle="Active time and scroll depth per page view" padded={false}>
        {res.data.top_pages.length ? (
          <div className="overflow-x-auto px-2 pb-2">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th className="num">Views</th>
                  <th className="num">Visitors</th>
                  <th className="num">Avg. time</th>
                  <th className="num">Avg. scroll</th>
                </tr>
              </thead>
              <tbody>
                {res.data.top_pages.map((t) => (
                  <tr key={t.path}>
                    <td>
                      <span className="text-ink">{pageName(t.path)}</span>
                      {pageName(t.path) !== t.path && <span className="ml-2 text-[12px] text-[var(--viz-ink-2)]">{t.path}</span>}
                    </td>
                    <td className="num">{num(t.views)}</td>
                    <td className="num">{num(t.visitors)}</td>
                    <td className="num">{duration(t.avg_ms)}</td>
                    <td className="num">{t.avg_scroll}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty />
        )}
      </Card>

      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Top clicks" subtitle="Tracked links and buttons">
          <RankedBars
            limit={10}
            rows={res.data.top_clicks.map((c) => ({
              key: c.label,
              label: <code className="text-[12px]">{c.label}</code>,
              value: c.clicks,
              tip: `${num(c.visitors)} visitors`,
            }))}
          />
        </Card>
        <Card title="Campaigns" subtitle="UTM source / medium / campaign">
          <RankedBars
            empty="No tagged campaigns yet. Add ?utm_source=…&utm_campaign=… to links you share."
            rows={res.data.campaigns.map((c) => ({ key: c.name, label: c.name, value: c.sessions }))}
          />
        </Card>
        <Card title="Events" subtitle="Everything visitors did">
          <RankedBars
            rows={res.data.event_types.map((e) => ({ key: e.type, label: EVENT_LABELS[e.type] ?? e.type, value: e.count }))}
          />
        </Card>
        <Card title="Countries">
          <RankedBars limit={8} rows={res.data.countries.map((c) => ({ key: c.name, label: countryName(c.name), value: c.sessions }))} />
        </Card>
        <Card title="Devices">
          <RankedBars rows={res.data.devices.map((d) => ({ key: d.name, label: cap(d.name), value: d.sessions }))} />
        </Card>
        <Card title="Browsers">
          <RankedBars rows={res.data.browsers.map((b) => ({ key: b.name, label: b.name, value: b.sessions }))} />
        </Card>
      </div>
    </>
  )
}
