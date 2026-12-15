import { z } from 'zod'
import { validSignature } from '@/lib/list-email'
import { serviceClient } from '@/lib/supabase/clients'
import { getProduct } from '@/lib/catalog'

// The signed fragment never enters query strings or access logs. Never return the subscriber's address.
export async function POST(request: Request) {
  const body = z
    .object({ id: z.uuid(), token: z.string().length(64) })
    .safeParse(await request.json().catch(() => null))
  if (!body.success || !validSignature(body.data.id, body.data.token)) return Response.json({}, { status: 400 })
  const client = serviceClient()
  if (!client) return Response.json({}, { status: 503 })
  const { data, error } = await client
    .from('waitlist')
    .select('product_slug,size,opening_only')
    .eq('id', body.data.id)
    .maybeSingle()
  if (error) return Response.json({}, { status: 500 })
  if (!data) return Response.json({}, { status: 404 })
  const piece = data.product_slug ? await getProduct(data.product_slug) : null
  return Response.json(
    {
      title:
        piece?.name ??
        (data.product_slug ? 'Single piece alert' : data.opening_only ? 'Opening notice' : 'All releases'),
      size: data.size,
      single: !!data.product_slug || data.opening_only,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
