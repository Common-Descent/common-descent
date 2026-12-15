import type { ProductContent, ProductStatus, Size } from '@/content/products'

/** A product as the storefront renders it: editorial content + live commerce fields. */
export type Product = ProductContent & {
  priceCents: number
  currency: string
  status: ProductStatus
  launchLabel: string | null
  sizes: Size[]
  /** Units per size. A size missing from the map is unlimited. */
  inventory: Partial<Record<Size, number>>
  featured: boolean
  sortOrder: number
  stripePriceId: string | null
  source: 'database' | 'local'
}

export const isLive = (p: Pick<Product, 'status'>) => p.status === 'live'

export function sizeAvailable(p: Pick<Product, 'status' | 'inventory'>, size: Size) {
  if (p.status !== 'live') return false
  const n = p.inventory[size]
  return n === undefined || n > 0
}

export function formatPrice(cents: number, currency = 'usd') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function statusLabel(p: Pick<Product, 'status' | 'launchLabel'>) {
  switch (p.status) {
    case 'live':
      return 'Available now'
    case 'waitlist':
      return p.launchLabel ?? 'Coming soon'
    case 'sold_out':
      return 'Sold out'
    default:
      return 'Unavailable'
  }
}

/** Short badge text for cards. */
export function badgeLabel(p: Pick<Product, 'status'>) {
  return p.status === 'live' ? 'Available' : p.status === 'sold_out' ? 'Sold out' : 'Coming soon'
}
