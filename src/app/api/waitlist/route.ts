import { launchOnly } from '@/lib/launch'
import { getProduct } from '@/lib/catalog'
import { SIZES } from '@/content/products'
import { sendListReceipt } from '@/lib/list-email'

import { z } from 'zod'
import { clientIp } from '@/lib/analytics/ua'
import { rateLimit } from '@/lib/rate-limit'
import { serviceClient } from '@/lib/supabase/clients'

const Body = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  product: z.string().max(120).nullish(),
  size: z.enum(SIZES).nullish(),
  source: z.string().max(40).nullish(),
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
  if (launchOnly && product != null)
    return Response.json({ ok: false, error: 'Only the drop list is open.' }, { status: 400 })
  const piece = product ? await getProduct(product) : null
  if (product != null && !piece) return Response.json({ ok: false, error: 'Unknown piece.' }, { status: 400 })
  if ((size && !piece?.sizes.includes(size)) || source === 'checkout')
    return Response.json({ ok: false, error: 'Invalid signup preference.' }, { status: 400 })
  const client = serviceClient()
  if (!client) {
    return Response.json({ ok: false, error: 'The list is not open yet. Please try again soon.' }, { status: 503 })
  }

  const { data, error } = await client.rpc('join_waitlist', {
    p_email: email,
    p_product: product ?? null,
    p_size: size ?? null,
    p_visitor: null,
    p_source: source ?? null,
  })

  if (error) {
    const unknown = /unknown product|invalid email/.test(error.message)
    console.error('[waitlist] join failed:', error.message)
    return Response.json(
      {
        ok: false,
        error: unknown ? 'We could not add you to that list.' : 'Something went wrong. Please try again.',
      },
      { status: unknown ? 400 : 500 },
    )
  }
  if ((process.env.RESEND_API_KEY || process.env.RESEND_FROM) && !data?.confirmed) {
    try {
      const id = z.uuid().parse(data?.id)
      await sendListReceipt(id, email, piece ? { slug: piece.slug, name: piece.name, size } : undefined)
      const receipt = await client
        .from('waitlist')
        .update({ confirmation_sent_at: new Date().toISOString() })
        .eq('id', id)
      if (receipt.error) throw new Error('Could not record receipt delivery')
    } catch (error) {
      console.error('[waitlist] Confirmation failed', error instanceof Error ? error.message : 'Unknown error')
      return Response.json({ ok: true, receiptFailed: true })
    }
  }
  return Response.json({ ok: true })
}
