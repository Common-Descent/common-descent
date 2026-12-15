import 'server-only'
import { editorialSchema, type Editorial } from './editorial'
import { cacheLife, cacheTag } from 'next/cache'
import { PRODUCTS, SIZES, type ProductStatus, type Size } from '@/content/products'
import { publicClient } from '@/lib/supabase/clients'
import type { Product } from '@/lib/product'

type ProductRow = {
  slug: string
  style_code: string
  name: string
  colorway: string
  editorial: Editorial | null
  status: ProductStatus

  sizes: string[] | null

  tags: string[] | null
  featured: boolean
  sort_order: number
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
    const seed = PRODUCTS.find((p) => p.slug === row.slug)
    const e = row.editorial && editorialSchema.parse(row.editorial)
    const customGallery = !!e?.images.length
    const images = customGallery ? e!.images : seed?.images
    if (!images?.length || (!seed && !e)) throw new Error('Missing published content for ' + row.slug)
    const defaults = { priceCents: 0, status: 'waitlist' as const, launchLabel: 'Coming soon' }
    out.push({
      defaults,
      customGallery,
      images,
      slug: row.slug,
      category: e?.category ?? seed!.category,
      summary: e?.summary ?? seed!.summary,
      tagline: seed?.tagline ?? e!.summary,
      story: e ? e.story.split(/\n+/).filter(Boolean) : seed!.story,
      fit: e ? { label: 'Fit', note: e.fit } : seed!.fit,
      materials: e?.fabric ? [{ label: 'Fabric', value: e.fabric }] : (seed?.materials ?? []),
      care: e ? e.care.split(/\n+/).filter(Boolean) : seed!.care,
      construction: seed?.construction ?? [],
      features: customGallery ? [] : seed!.features,
      highlights: seed?.highlights ?? [],
      measurements: seed?.measurements ?? [],
      palette: seed?.palette ?? [],
      pairsWith: seed?.pairsWith ?? [],
      name: row.name,
      colorway: row.colorway,
      styleCode: row.style_code,
      tags: row.tags ?? [],
      priceCents: 0,
      currency: 'usd',
      status: row.status,
      launchLabel: 'Coming soon',
      sizes: row.sizes?.filter((s): s is Size => (SIZES as readonly string[]).includes(s)) ?? [...SIZES],
      inventory: {},
      featured: row.featured,
      sortOrder: row.sort_order,
      stripePriceId: null,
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
    .select('slug, style_code, name, colorway, status, sizes, tags, featured, sort_order, editorial')
    .eq('status', 'waitlist')
    .order('sort_order', { ascending: true })

  if (error) {
    throw new Error('Unable to load the storefront catalog', { cause: error })
  }
  return merge((data ?? []) as ProductRow[])
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts()
  return all.find((p) => p.slug === slug) ?? null
}
