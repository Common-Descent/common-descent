import type { Metadata } from 'next'
import Link from 'next/link'
import { StatTile } from '@/components/admin/figures'
import { Card, Empty, ErrorNote, PageHeader, StatusPill } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { listOrders } from '@/lib/admin/data'
import { productName } from '@/lib/admin/describe'
import { dateTime, money, num } from '@/lib/admin/format'
import { env, isStripeConfigured } from '@/lib/env'

export const metadata: Metadata = { title: 'Orders' }

export default async function OrdersPage() {
  const { supabase } = await requireAdmin()
  const res = await listOrders(supabase)
  const tz = env.analyticsTimezone

  const header = (
    <PageHeader
      title="Orders"
      description={
        isStripeConfigured()
          ? 'Orders recorded by the Stripe webhook.'
          : 'Checkout is not connected yet. Once Stripe is wired in (see the README), paid orders land here and in the purchase metrics.'
      }
    />
  )
  if (res.error !== null) return (<>{header}<ErrorNote message={res.error} /></>)

  const paid = res.data.filter((o) => o.status === 'paid')
  const revenue = paid.reduce((s, o) => s + o.amount_cents, 0)
  const units = paid.reduce((s, o) => s + o.items.reduce((u, i) => u + (i.qty ?? 1), 0), 0)

  return (
    <>
      {header}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Paid orders" value={num(paid.length)} />
        <StatTile label="Revenue" value={money(revenue)} />
        <StatTile label="Average order" value={paid.length ? money(revenue / paid.length) : '—'} />
        <StatTile label="Units sold" value={num(units)} />
      </div>
      <Card className="mt-3" padded={false}>
        {res.data.length === 0 ? (
          <Empty>No orders yet.</Empty>
        ) : (
          <div className="overflow-x-auto px-2 pb-2">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Placed</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {res.data.map((o) => (
                  <tr key={o.id}>
                    <td className="whitespace-nowrap">{dateTime(o.created_at, tz)}</td>
                    <td>
                      {o.visitor_id ? (
                        <Link href={`/admin/visitors/${o.visitor_id}`} className="hover:underline">
                          {o.email ?? 'Visitor'}
                        </Link>
                      ) : (
                        o.email ?? '—'
                      )}
                    </td>
                    <td>
                      {o.items.map((i, n) => (
                        <span key={n} className="block text-[12px]">
                          {i.qty ?? 1} × {productName(i.slug)}
                          {i.size ? ` · ${i.size}` : ''}
                        </span>
                      ))}
                    </td>
                    <td>
                      <StatusPill status={o.status} />
                    </td>
                    <td className="num">{money(o.amount_cents, o.currency.toUpperCase())}</td>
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
