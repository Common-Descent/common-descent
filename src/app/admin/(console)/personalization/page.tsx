import type { Metadata } from 'next'
import { RankedBars } from '@/components/admin/figures'
import { Card, Empty, ErrorNote, PageHeader, RangePicker } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { getPersonalization, type VariantRow } from '@/lib/admin/data'
import { productName } from '@/lib/admin/describe'
import { num, pct, ratio } from '@/lib/admin/format'
import { resolveRange } from '@/lib/admin/range'

export const metadata: Metadata = { title: 'Personalization' }

const SLOTS: Record<string, { label: string; note: string }> = {
  home_feature: { label: 'Home · lead piece', note: 'Which piece opens the collection on the home page. Ranked per visitor.' },
  home_secondary: { label: 'Home · second piece', note: 'The piece shown beside the lead.' },
  shop_grid: { label: 'Shop · first in grid', note: 'Order of the shop grid. Ranked per visitor.' },
  pdp_pairs: { label: 'Product page · complete the chapter', note: 'The piece suggested under a product.' },
  concierge: { label: 'Concierge note', note: 'The personal note shown to returning visitors.' },
}

const SEGMENTS: Record<string, string> = {
  'cart-holder': 'Has items in the bag',
  waitlister: 'On a waitlist',
  engaged: 'Spent real time with a piece',
  returning: 'Came back more than once',
  browsing: 'Looked around',
  newcomer: 'First visit, no signal yet',
  unclassified: 'Before personalization data',
}

function variantName(v: string) {
  const [kind, value] = v.split(':')
  if (kind === 'product') return productName(value) ?? value
  if (kind === 'concierge') return { 'now-live': '“Now available”', bag: '“Still in your bag”', waitlisted: '“You’re on the list”', resume: '“Pick up where you left off”' }[value] ?? value
  return v
}

/** Posterior mean of the bandit's Beta(1 + wins, 9 + losses) belief. */
function belief(r: VariantRow) {
  const wins = Math.min(r.exposures, r.clicks + r.conversions)
  return (1 + wins) / (10 + r.exposures)
}

export default async function PersonalizationPage({ searchParams }: PageProps<'/admin/personalization'>) {
  const sp = await searchParams
  const range = await resolveRange(sp.range)
  const { supabase } = await requireAdmin()
  const res = await getPersonalization(supabase, range)

  const header = (
    <PageHeader
      title="Personalization"
      description="How the storefront tailors itself. Each slot learns which piece earns attention, and each visitor sees what matches their interest."
    >
      <RangePicker value={range.key} path="/admin/personalization" />
    </PageHeader>
  )
  if (res.error !== null) return (<>{header}<ErrorNote message={res.error} /></>)

  const slots = new Map<string, VariantRow[]>()
  for (const v of res.data.variants) {
    if (!slots.has(v.slot)) slots.set(v.slot, [])
    slots.get(v.slot)!.push({ ...v, exposures: Number(v.exposures), clicks: Number(v.clicks), conversions: Number(v.conversions) })
  }

  return (
    <>
      {header}

      <Card title="How ranking works">
        <div className="grid gap-5 text-[13px] leading-relaxed text-ink/80 md:grid-cols-3">
          <p>
            <strong className="font-medium text-ink">65% interest.</strong> Each browser keeps a private profile of the pieces
            and themes it spends time with — views, active time, sizes chosen, items bagged or waitlisted — fading with a
            two-week half-life.
          </p>
          <p>
            <strong className="font-medium text-ink">35% performance.</strong> A Thompson-sampling bandit tests which piece
            earns the most clicks in each slot, exploring while evidence is thin and settling as it grows.
          </p>
          <p>
            <strong className="font-medium text-ink">Merchandising.</strong> Featured and live pieces get a small lift. A
            waitlisted piece that goes live jumps to first for the people waiting for it.
          </p>
        </div>
      </Card>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        {slots.size === 0 && (
          <Card title="Slots" className="xl:col-span-2">
            <Empty>No personalized impressions in this range yet.</Empty>
          </Card>
        )}
        {[...slots.entries()].map(([slot, rows]) => {
          const meta = SLOTS[slot] ?? { label: slot, note: '' }
          const maxCtr = Math.max(0.0001, ...rows.map((r) => ratio(r.clicks, r.exposures)))
          return (
            <Card key={slot} title={meta.label} subtitle={meta.note} padded={false}>
              <div className="overflow-x-auto px-2 pb-2">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Shown</th>
                      <th className="num">Impressions</th>
                      <th className="num">Clicks</th>
                      <th>Click rate</th>
                      <th className="num">Converted</th>
                      <th className="num" title="The bandit's current estimate of this choice's success rate">
                        Belief
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows
                      .sort((a, b) => b.exposures - a.exposures)
                      .map((r) => {
                        const ctr = ratio(r.clicks, r.exposures)
                        return (
                          <tr key={r.variant}>
                            <td className="text-ink">{variantName(r.variant)}</td>
                            <td className="num">{num(r.exposures)}</td>
                            <td className="num">{num(r.clicks)}</td>
                            <td className="min-w-[140px]">
                              <div className="flex items-center gap-2">
                                <div className="h-2 flex-1 rounded-r-[4px] bg-[var(--viz-track)]/60">
                                  <div className="h-2 rounded-r-[4px] bg-[var(--viz-accent)]" style={{ width: `${(ctr / maxCtr) * 100}%` }} />
                                </div>
                                <span className="w-12 text-right tabular-nums">{pct(ctr)}</span>
                              </div>
                            </td>
                            <td className="num">{num(r.conversions)}</td>
                            <td className="num">{pct(belief(r))}</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card title="Visitor segments" subtitle={`Visitors active in the last ${range.label}`}>
          <RankedBars
            rows={res.data.segments.map((s) => ({ key: s.segment, label: SEGMENTS[s.segment] ?? s.segment, value: Number(s.visitors) }))}
          />
        </Card>
        <Card title="Strongest interest" subtitle="Each visitor’s top piece">
          <RankedBars
            rows={res.data.interests.map((i) => ({ key: i.product, label: productName(i.product) ?? i.product, value: Number(i.visitors) }))}
          />
        </Card>
      </div>
    </>
  )
}
