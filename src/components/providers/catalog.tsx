'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { Product } from '@/lib/product'

const CatalogContext = createContext<Product[]>([])

export function CatalogProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  return <CatalogContext value={products}>{children}</CatalogContext>
}

export function useCatalog() {
  return useContext(CatalogContext)
}

export function useProductBySlug(slug: string) {
  return useContext(CatalogContext).find((p) => p.slug === slug)
}
