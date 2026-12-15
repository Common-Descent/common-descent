import { cookies } from 'next/headers'
import { z } from 'zod'
import { clientIp } from '@/lib/analytics/ua'
import { rateLimit } from '@/lib/rate-limit'
import { serviceClient } from '@/lib/supabase/clients'

const Body = z.object({
  email: z.email().max(254),
  product: z.string().max(120).nullish(),
  size: z.string().max(8).nullish(),
  source: z.string().max(40).nullish(),
  visitor_id: z.uuid().nullish(),
})

export async function POST(request: Request) {
  if (!rateLimit(`waitlist:${clientIp(request.headers)}`, 8, 10 * 60_000)) {
    return Response.json({ ok: false, error: 'Too many attempts — please try again shortly.' }, { status: 429 })
  }

  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return Response.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 })
  }
  const { email, product, size, source } = parsed.data
  const cookieVisitor = (await cookies()).get('cd_vid')?.value
  const visitor = z.uuid().safeParse(parsed.data.visitor_id ?? cookieVisitor)

  const client = serviceClient()
  if (!client) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[waitlist] Supabase not configured — would store:', { email, product, size, source })
      return Response.json({ ok: true, created: true, demo: true })
    }
    return Response.json({ ok: false, error: 'The list is not open yet. Please try again soon.' }, { status: 503 })
  }

  const { data, error } = await client.rpc('join_waitlist', {
    p_email: email,
    p_product: product ?? null,
    p_size: size ?? null,
    p_visitor: visitor.success ? visitor.data : null,
    p_source: source ?? null,
  })

  if (error) {
    const unknown = /unknown product|invalid email/.test(error.message)
    console.error('[waitlist] join failed:', error.message)
    return Response.json(
      { ok: false, error: unknown ? 'We could not add you to that list.' : 'Something went wrong. Please try again.' },
      { status: unknown ? 400 : 500 },
    )
  }
  return Response.json({ ok: true, created: Boolean(data?.created) })
}
