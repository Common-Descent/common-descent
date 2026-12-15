import { cookies } from 'next/headers'
import { z } from 'zod'
import { getProducts } from '@/lib/catalog'
import { CheckoutUnavailableError, createCheckoutSession, type CheckoutLine } from '@/lib/checkout'
import { sizeAvailable } from '@/lib/product'
import type { Size } from '@/content/products'

const Body = z.object({
  items: z
    .array(z.object({ slug: z.string().max(120), size: z.string().max(8), qty: z.number().int().min(1).max(5) }))
    .min(1)
    .max(20),
})

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ ok: false, error: 'invalid_cart' }, { status: 400 })

  const products = await getProducts()
  const lines: CheckoutLine[] = []
  const problems: string[] = []
  for (const item of parsed.data.items) {
    const product = products.find((p) => p.slug === item.slug)
    if (!product) {
      problems.push(`${item.slug} is no longer available`)
      continue
    }
    if (!sizeAvailable(product, item.size as Size)) {
      problems.push(`${product.name} in ${item.size} is not available right now`)
      continue
    }
    lines.push({ product, size: item.size, qty: item.qty })
  }
  if (problems.length) return Response.json({ ok: false, error: 'unavailable_items', problems }, { status: 409 })

  const subtotal = lines.reduce((sum, l) => sum + l.product.priceCents * l.qty, 0)
  try {
    const visitorId = (await cookies()).get('cd_vid')?.value
    const session = await createCheckoutSession(lines, { visitorId })
    return Response.json({ ok: true, url: session.url, subtotal })
  } catch (e) {
    if (e instanceof CheckoutUnavailableError) {
      return Response.json({ ok: false, error: 'checkout_unavailable', subtotal }, { status: 503 })
    }
    console.error('[checkout] failed:', e)
    return Response.json({ ok: false, error: 'checkout_failed' }, { status: 500 })
  }
}
