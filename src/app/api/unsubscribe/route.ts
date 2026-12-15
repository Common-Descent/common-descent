import { z } from 'zod'
import { validSignature } from '@/lib/list-email'
import { serviceClient } from '@/lib/supabase/clients'

export async function POST(request: Request) {
  const body = z
    .object({ id: z.uuid(), token: z.string().length(64) })
    .safeParse(await request.json().catch(() => null))
  if (!body.success || !validSignature(body.data.id, body.data.token))
    return Response.json({ ok: false }, { status: 400 })
  const client = serviceClient()
  if (!client) return Response.json({ ok: false }, { status: 503 })
  const { error } = await client.from('waitlist').delete().eq('id', body.data.id)
  return Response.json({ ok: !error }, { status: error ? 500 : 200 })
}
