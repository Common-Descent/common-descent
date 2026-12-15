import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { PRODUCTS, SIZES, type ProductStatus, type Size } from '@/content/products'
import { publicClient } from '@/lib/supabase/clients'
import type { Product } from '@/lib/product'

type ProductRow = {
  slug: string
  style_code: string
  name: string
  colorway: string
  price_cents: number
  currency: string
  status: ProductStatus
  launch_label: string | null
  sizes: string[] | null
  inventory: Record<string, number> | null
  tags: string[] | null
  featured: boolean
  sort_order: number
  stripe_price_id: string | null
}

function localProducts(): Product[] {
  return PRODUCTS.map((c, i) => ({
    ...c,
    priceCents: c.defaults.priceCents,
    currency: 'usd',
    status: c.defaults.status,
    launchLabel: c.defaults.launchLabel,
    sizes: [...SIZES],
    inventory: {},
    featured: true,
    sortOrder: i + 1,
    stripePriceId: null,
    source: 'local' as const,
  }))
}

function merge(rows: ProductRow[]): Product[] {
  const out: Product[] = []
  for (const row of rows) {
    const c = PRODUCTS.find((p) => p.slug === row.slug)
    if (!c) continue // no editorial content/imagery yet — keep it off the storefront
    out.push({
      ...c,
      name: row.name || c.name,
      colorway: row.colorway || c.colorway,
      styleCode: row.style_code || c.styleCode,
      tags: row.tags?.length ? row.tags : c.tags,
      priceCents: row.price_cents,
      currency: row.currency ?? 'usd',
      status: row.status,
      launchLabel: row.launch_label,
      sizes: (row.sizes?.filter((s): s is Size => (SIZES as readonly string[]).includes(s)) ?? [...SIZES]),
      inventory: (row.inventory ?? {}) as Partial<Record<Size, number>>,
      featured: row.featured,
      sortOrder: row.sort_order,
      stripePriceId: row.stripe_price_id,
      source: 'database',
    })
  }
  return out
}

/** All storefront products (non-archived), ordered for merchandising. */
export async function getProducts(): Promise<Product[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('products')

  const client = publicClient()
  if (!client) return localProducts()

  const { data, error } = await client
    .from('products')
    .select(
      'slug, style_code, name, colorway, price_cents, currency, status, launch_label, sizes, inventory, tags, featured, sort_order, stripe_price_id',
    )
    .neq('status', 'archived')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('[catalog] Supabase read failed, using local catalog:', error.message)
    return localProducts()
  }
  const merged = merge((data ?? []) as ProductRow[])
  return merged.length ? merged : localProducts()
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts()
  return all.find((p) => p.slug === slug) ?? null
}
