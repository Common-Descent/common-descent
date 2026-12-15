import { z } from 'zod'
import { publicClient, sessionClient } from '@/lib/supabase/clients'

export async function GET(req: Request, { params }: RouteContext<'/media/[id]'>) {
  const { id } = await params
  if (!z.uuid().safeParse(id)) return new Response(null, { status: 404 })
  const preview = new URL(req.url).searchParams.has('preview')
  const db = preview ? await sessionClient() : publicClient()
  if (!db) return new Response(null, { status: 503 })
  const { data, error } = await db.from('product_media').select('content').eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) return new Response(null, { status: 404 })
  return new Response(Buffer.from(data.content.slice(2), 'hex'), {
    headers: {
      'content-type': 'image/webp',
      'cache-control': preview ? 'private, no-store' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
