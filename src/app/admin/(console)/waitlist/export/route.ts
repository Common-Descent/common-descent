import { getAdmin } from '@/lib/admin/auth'
import { listProductRows, listWaitlist } from '@/lib/admin/data'

import { sessionClient } from '@/lib/supabase/clients'

function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? '' : String(v)
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export async function GET(request: Request) {
  const admin = await getAdmin()
  if (admin.state !== 'admin') return new Response('Not authorized', { status: 401 })
  const supabase = (await sessionClient())!

  const rows = await listProductRows(supabase)
  if (rows.error !== null) return new Response(rows.error, { status: 500 })
  const productName = (slug: string | null) => PRODUCTS.find((p) => p.slug === slug)?.name
  const PRODUCTS = rows.data
  const product = new URL(request.url).searchParams.get('product')
  const res = await listWaitlist(supabase, product)
  if (res.error !== null) return new Response(res.error, { status: 500 })

  const header = ['email', 'product', 'product_slug', 'size', 'source', 'joined_at', 'visitor_id']
  const lines = res.data.map((r) =>
    [
      r.email,
      r.source === 'checkout' ? 'Checkout alert' : (productName(r.product_slug) ?? 'The list'),
      r.product_slug ?? '',
      r.size ?? '',
      r.source ?? '',
      r.created_at,
      r.visitor_id ?? '',
    ]
      .map(csvCell)
      .join(','),
  )
  const name = `common-descent-waitlist${product ? `-${product}` : ''}.csv`
  return new Response([header.join(','), ...lines].join('\r\n') + '\r\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${name}"`,
      'cache-control': 'private, no-store',
    },
  })
}
