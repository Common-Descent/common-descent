import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { env } from '@/lib/env'
import type { Range } from './range'

/* Shapes returned by the admin_* RPCs in supabase/migrations. */

export type Kpis = {
  visitors: number
  new_visitors: number
  sessions: number
  pageviews: number
  avg_session_ms: number
  bounce_rate: number
  product_views: number
  avg_product_view_ms: number
  clicks: number
  add_to_cart: number
  checkouts: number
  waitlist: number
  purchases: number
  revenue_cents: number
}

export type SeriesPoint = { t: string; visitors: number; pageviews: number; product_views: number }
export type Named = { name: string; sessions: number }

export type Overview = {
  range: { from: string; to: string; bucket: 'hour' | 'day'; tz: string }
  kpis: Kpis
  previous: Kpis
  live: number
  series: SeriesPoint[]
  funnel: {
    sessions: number
    viewed_product: number
    engaged: number
    added_to_cart: number
    checkout: number
    purchased: number
  }
  top_pages: { path: string; views: number; visitors: number; avg_ms: number; avg_scroll: number }[]
  referrers: Named[]
  campaigns: Named[]
  devices: Named[]
  browsers: Named[]
  countries: Named[]
  top_clicks: { label: string; clicks: number; visitors: number }[]
  event_types: { type: string; count: number }[]
}

export type ProductStats = {
  slug: string
  name: string
  style_code: string
  colorway: string
  status: 'live' | 'waitlist' | 'sold_out' | 'archived'
  price_cents: number
  featured: boolean
  views: number
  viewers: number
  view_sessions: number
  avg_view_ms: number
  median_view_ms: number
  total_view_ms: number
  avg_scroll: number
  add_to_cart: number
  atc_sessions: number
  waitlist: number
  waitlist_total: number
  size_guide_opens: number
  units_sold: number
  revenue_cents: number
  sizes: Record<string, number>
  images: Record<string, number>
  daily: { d: string; views: number }[]
}

export type ActivityItem = {
  type: string
  at: string
  visitor_id: string
  session_id: string | null
  path: string | null
  product_slug: string | null
  label: string | null
  value: number | null
  props: Record<string, unknown> | null
  country: string | null
  device: string | null
  email: string | null
}

export type VisitorRow = {
  id: string
  first_seen: string
  last_seen: string
  email: string | null
  first_referrer: string | null
  first_landing: string | null
  first_utm: Record<string, string> | null
  device: string | null
  browser: string | null
  os: string | null
  country: string | null
  region: string | null
  city: string | null
  session_count: number
  event_count: number
  /** Storefront personalization snapshot (see personalization/profile.ts → snapshot). */
  profile: {
    segment?: string
    top?: string | null
    size?: string
    visits?: number
    products?: Record<string, number>
    tags?: Record<string, number>
    waitlist?: string[]
    cart?: string[]
    source?: string
  } | null
  is_bot: boolean
}

export type SessionRow = {
  id: string
  started_at: string
  last_seen: string
  landing_path: string | null
  referrer: string | null
  referrer_host: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  device: string | null
  page_views: number
  events: number
}

export type TimelineItem = {
  type: string
  at: string
  session_id: string | null
  path: string | null
  product_slug: string | null
  label: string | null
  props: Record<string, unknown> | null
}

export type WaitlistRow = {
  id: string
  email: string
  product_slug: string | null
  size: string | null
  visitor_id: string | null
  source: string | null
  notified_at: string | null
  created_at: string
}

export type OrderRow = {
  id: string
  stripe_session_id: string | null
  visitor_id: string | null
  email: string | null
  status: 'pending' | 'paid' | 'refunded' | 'cancelled'
  amount_cents: number
  currency: string
  items: { slug: string; size?: string; qty?: number; price_cents?: number }[]
  created_at: string
}

export type VisitorDetail = {
  visitor: VisitorRow | null
  sessions: SessionRow[]
  timeline: TimelineItem[]
  products: { slug: string; views: number; total_ms: number }[]
  waitlist: WaitlistRow[]
  orders: OrderRow[]
}

export type VariantRow = { slot: string; variant: string; exposures: number; clicks: number; conversions: number }

export type Personalization = {
  variants: VariantRow[]
  segments: { segment: string; visitors: number }[]
  interests: { product: string; visitors: number }[]
}

export type Result<T> = { data: T; error: null } | { data: null; error: string }

function fail<T>(message: string): Result<T> {
  return { data: null, error: message }
}

async function rpc<T>(supabase: SupabaseClient, fn: string, args: Record<string, unknown>): Promise<Result<T>> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) return fail(error.message)
  return { data: data as T, error: null }
}

export const getOverview = (s: SupabaseClient, r: Range) =>
  rpc<Overview>(s, 'admin_overview', { p_from: r.from, p_to: r.to, p_tz: env.analyticsTimezone })

export const getProductStats = (s: SupabaseClient, r: Range) =>
  rpc<ProductStats[]>(s, 'admin_products', { p_from: r.from, p_to: r.to })

export const getActivity = (s: SupabaseClient, type: string | null, limit = 150) =>
  rpc<ActivityItem[]>(s, 'admin_activity', { p_limit: limit, p_type: type })

export const getVisitor = (s: SupabaseClient, id: string) => rpc<VisitorDetail>(s, 'admin_visitor', { p_id: id })

export const getPersonalization = (s: SupabaseClient, r: Range) =>
  rpc<Personalization>(s, 'admin_personalization', { p_from: r.from, p_to: r.to })

export const VISITORS_PAGE_SIZE = 50

export async function listVisitors(
  s: SupabaseClient,
  opts: { page: number; q?: string; known?: boolean },
): Promise<Result<{ rows: VisitorRow[]; total: number }>> {
  let query = s
    .from('visitors')
    .select('*', { count: 'exact' })
    .eq('is_bot', false)
    .order('last_seen', { ascending: false })
    .range(opts.page * VISITORS_PAGE_SIZE, opts.page * VISITORS_PAGE_SIZE + VISITORS_PAGE_SIZE - 1)
  if (opts.known) query = query.not('email', 'is', null)
  if (opts.q) {
    const q = opts.q.replace(/[%,()]/g, ' ').trim()
    if (/^[0-9a-f-]{6,36}$/i.test(q) && q.includes('-')) query = query.eq('id', q)
    else if (q) query = query.or(`email.ilike.%${q}%,city.ilike.%${q}%,country.ilike.%${q}%`)
  }
  const { data, error, count } = await query
  if (error) return fail(error.message)
  return { data: { rows: (data ?? []) as VisitorRow[], total: count ?? 0 }, error: null }
}

export async function listWaitlist(s: SupabaseClient, product?: string | null): Promise<Result<WaitlistRow[]>> {
  let query = s.from('waitlist').select('*').order('created_at', { ascending: false }).limit(5000)
  if (product === 'newsletter') query = query.is('product_slug', null).eq('opening_only',false)
  else if(product==='opening') query=query.eq('opening_only',true)
  else if (product) query = query.eq('product_slug', product)
  const { data, error } = await query
  if (error) return fail(error.message)
  return { data: (data ?? []) as WaitlistRow[], error: null }
}

export async function listOrders(s: SupabaseClient): Promise<Result<OrderRow[]>> {
  const { data, error } = await s.from('orders').select('*').order('created_at', { ascending: false }).limit(500)
  if (error) return fail(error.message)
  return { data: (data ?? []) as OrderRow[], error: null }
}

export type ProductRow = {
  editorial:import('@/lib/editorial').Editorial|null
  style_code:string
  colorway:string
  sizes:string[]
  tags:string[]
  slug: string
  name: string
  status: ProductStats['status']
  price_cents: number
  currency: string
  launch_label: string | null
  featured: boolean
  sort_order: number
  inventory: Record<string, number>
  stripe_price_id: string | null
  updated_at: string
}

export async function listProductRows(s: SupabaseClient): Promise<Result<ProductRow[]>> {
  const { data, error } = await s
    .from('products')
    .select('slug,name,status,style_code,colorway,sizes,tags,editorial,price_cents,currency,launch_label,featured,sort_order,inventory,stripe_price_id,updated_at')
    .order('sort_order')
  if (error) return fail(error.message)
  return { data: (data ?? []) as ProductRow[], error: null }
}
