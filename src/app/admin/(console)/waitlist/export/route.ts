import { getAdmin } from '@/lib/admin/auth'
import { listWaitlist } from '@/lib/admin/data'
import { productName } from '@/lib/admin/describe'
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

  const product = new URL(request.url).searchParams.get('product')
  const res = await listWaitlist(supabase, product)
  if (res.error !== null) return new Response(res.error, { status: 500 })

  const header = ['email', 'product', 'product_slug', 'size', 'source', 'joined_at', 'visitor_id']
  const lines = res.data.map((r) =>
    [r.email, productName(r.product_slug) ?? 'The list', r.product_slug ?? '', r.size ?? '', r.source ?? '', r.created_at, r.visitor_id ?? '']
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
