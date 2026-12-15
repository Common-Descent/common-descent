import 'server-only'
import { cacheLife, cacheTag, io } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { serviceClient } from '@/lib/supabase/clients'
import type { Product } from '@/lib/product'
import { decodeProfile, PROFILE_COOKIE, segmentOf, topProduct, type Profile } from './profile'

/**
 * Storefront decisioning.
 *
 *  score(product) = 0.65 · affinity   (what this visitor has shown interest in)
 *                 + 0.35 · bandit     (Thompson sample of the slot's live CTR)
 *                 + merchandising prior (featured flag, sort order, availability)
 *
 * New visitors have no affinity, so the bandit decides: it keeps exploring
 * while learning which piece earns the most clicks in each slot. Exposures and
 * clicks are logged as `exposure` / `click` events with { slot, variant }, and
 * `variant_stats()` in Postgres turns them back into the bandit's evidence.
 */

export type VariantStat = { slot: string; variant: string; exposures: number; clicks: number; conversions: number }

export type Ranked = {
  product: Product
  score: number
  reason: 'affinity' | 'in-bag' | 'waitlisted' | 'explore' | 'merchandised'
}

export async function readProfile(): Promise<Profile> {
  const store = await cookies()
  return decodeProfile(
    store.get('cd_consent')?.value === 'granted' && (await headers()).get('sec-gpc') !== '1'
      ? store.get(PROFILE_COOKIE)?.value
      : undefined,
  )
}

/** Live slot performance over the last 30 days, cached for a few minutes. */
export async function getVariantStats(): Promise<VariantStat[]> {
  'use cache'
  cacheLife('minutes')
  cacheTag('variant-stats')
  const client = serviceClient()
  if (!client) return []
  const to = new Date(Date.now() + 60_000).toISOString()
  const from = new Date(Date.now() - 30 * 86400_000).toISOString()
  const { data, error } = await client.rpc('variant_stats', { p_from: from, p_to: to })
  if (error) {
    console.error('[personalization] variant_stats failed:', error.message)
    return []
  }
  return (data ?? []).map((r: VariantStat) => ({
    ...r,
    exposures: Number(r.exposures),
    clicks: Number(r.clicks),
    conversions: Number(r.conversions),
  }))
}

// --- Beta sampling (Marsaglia–Tsang gamma) ---------------------------------
function gaussian() {
  let u = 0
  let v = 0
  while (u === 0) u = Math.random()
  while (v === 0) v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
function gamma(k: number): number {
  if (k < 1) return gamma(k + 1) * Math.pow(Math.random(), 1 / k)
  const d = k - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number
    let v: number
    do {
      x = gaussian()
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = Math.random()
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}
function betaSample(a: number, b: number) {
  const x = gamma(a)
  return x / (x + gamma(b))
}

export function affinityOf(profile: Profile, p: Product) {
  const direct = profile.p[p.slug] ?? 0
  const tags = p.tags.reduce((sum, t) => sum + (profile.t[t] ?? 0), 0)
  return direct + 0.35 * tags
}

/**
 * Rank products for a slot. Pure apart from Math.random (Thompson sampling),
 * so call it only at request time.
 */
export function rank(products: Product[], profile: Profile, stats: VariantStat[], slot: string): Ranked[] {
  const affinities = products.map((p) => affinityOf(profile, p))
  const maxAff = Math.max(1, ...affinities)
  const slotStats = new Map(stats.filter((s) => s.slot === slot).map((s) => [s.variant, s]))

  const scored = products.map((product, i) => {
    const s = slotStats.get(`product:${product.slug}`)
    // Reward = click or conversion. Prior Beta(1, 9) ≈ a 10% CTR guess.
    const wins = s ? Math.min(s.exposures, s.clicks + s.conversions) : 0
    const trials = s?.exposures ?? 0
    const bandit = betaSample(1 + wins, 9 + Math.max(0, trials - wins))
    const affinity = affinities[i] / maxAff
    const prior = (product.featured ? 0.05 : 0) + (product.status === 'live' ? 0.04 : 0) - product.sortOrder * 0.01

    let score = 0.65 * affinity + 0.35 * bandit + prior
    let reason: Ranked['reason'] = affinities[i] > 0 ? 'affinity' : trials > 0 ? 'explore' : 'merchandised'
    if (profile.c.includes(product.slug)) {
      score -= 0.25 // already in the bag: make room for discovery
      reason = 'in-bag'
    }
    if (profile.w.includes(product.slug) && product.status === 'live') {
      score += 1 // waitlisted piece just went live: lead with it
      reason = 'waitlisted'
    }
    return { product, score, reason }
  })

  return scored.sort((a, b) => b.score - a.score)
}

/**
 * Rank at request time. The Thompson sample is random, so it must never be
 * baked into a prerender or a partial prefetch: `io()` keeps it out of both.
 */
export async function personalize(products: Product[], slot: string): Promise<Ranked[]> {
  if ((await cookies()).get('cd_consent')?.value !== 'granted' || (await headers()).get('sec-gpc') === '1') {
    return products.map((product) => ({ product, reason: 'merchandised', score: 0 }))
  }
  const [profile, stats] = await Promise.all([readProfile(), getVariantStats()])
  await io()
  return rank(products, profile, stats, slot)
}

export type Concierge =
  | { kind: 'now-live'; product: Product }
  | { kind: 'bag'; product: Product; count: number }
  | { kind: 'waitlisted'; product: Product }
  | { kind: 'resume'; product: Product; size?: string }
  | null

/** The one personal note the storefront shows a returning visitor. */
export function concierge(products: Product[], profile: Profile): Concierge {
  const bySlug = new Map(products.map((p) => [p.slug, p]))
  const nowLive = profile.w.map((s) => bySlug.get(s)).find((p) => p?.status === 'live')
  if (nowLive) return { kind: 'now-live', product: nowLive }
  const inBag = profile.c.map((s) => bySlug.get(s)).find(Boolean)
  if (inBag) return { kind: 'bag', product: inBag, count: profile.c.length }
  const waiting = profile.w.map((s) => bySlug.get(s)).find(Boolean)
  if (waiting && profile.n >= 2) return { kind: 'waitlisted', product: waiting }
  const top = topProduct(profile)
  const topP = top ? bySlug.get(top) : undefined
  if (topP && profile.n >= 2) return { kind: 'resume', product: topP, size: profile.s }
  return null
}

export { segmentOf }
