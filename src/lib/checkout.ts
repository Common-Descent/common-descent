import 'server-only'
import { isStripeConfigured } from '@/lib/env'
import type { Product } from '@/lib/product'

export type CheckoutLine = { product: Product; size: string; qty: number }

export class CheckoutUnavailableError extends Error {
  constructor() {
    super('Checkout is not configured')
  }
}

/**
 * Stripe seam. The cart, validation, analytics and the `orders` table are in
 * place; wiring Stripe is limited to this function plus a webhook route.
 *
 * TODO(stripe):
 *  1. `npm i stripe`, set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET.
 *  2. Create a Checkout Session here from `lines` (use product.stripePriceId
 *     when set, else price_data from product.priceCents), with
 *     metadata: { visitor_id, items: JSON.stringify(lines) } and
 *     success_url `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`.
 *  3. Add app/api/stripe/webhook/route.ts: on `checkout.session.completed`
 *     insert into `orders` (status 'paid', items, amount) with the service
 *     client, and insert a `purchase` event for the visitor so the admin
 *     funnel and the personalisation bandit see the conversion.
 */
export async function createCheckoutSession(_lines: CheckoutLine[], _ctx: { visitorId?: string }): Promise<{ url: string }> {
  if (!isStripeConfigured()) throw new CheckoutUnavailableError()
  throw new CheckoutUnavailableError()
}
