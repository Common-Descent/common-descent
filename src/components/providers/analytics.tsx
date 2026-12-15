'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { startTracker, stopTracker, trackPage } from '@/lib/analytics/tracker'
import { subscribeConsent, trackingAllowed } from '@/lib/consent'
import { useCatalog } from './catalog'

/** Starts the first-party tracker and records a page view on every route change. */
export function Analytics() {
  const pathname = usePathname()
  const products = useCatalog()

  useEffect(() => {
    const sync = () => {
      if (trackingAllowed()) startTracker()
      else stopTracker()
    }
    sync()
    return subscribeConsent(() => {
      sync()
      if (trackingAllowed()) trackPage(location.pathname)
    })
  }, [])

  useEffect(() => {
    if (!trackingAllowed()) return
    startTracker()
    const match = pathname.match(/^\/products\/([^/]+)/)
    const product = match ? products.find((p) => p.slug === match[1]) : undefined
    // Let the new route set document.title first.
    const t = window.setTimeout(() => trackPage(pathname, { product: product?.slug, tags: product?.tags }), 50)
    return () => window.clearTimeout(t)
  }, [pathname, products])

  return null
}
