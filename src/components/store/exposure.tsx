'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { trackExposure } from '@/lib/analytics/tracker'

/**
 * Marks a personalised slot. Logs an `exposure` when at least half of it is
 * seen, and tags every click inside with { slot, variant } so the storefront
 * can learn which variant performs (see lib/personalization/engine.ts).
 */
export function Exposure({
  slot,
  variant,
  product,
  className,
  children,
}: {
  slot: string
  variant: string
  product?: string
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          trackExposure(slot, variant, product)
          io.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [slot, variant, product])

  return (
    <div ref={ref} className={className} data-track-slot={slot} data-track-variant={variant} data-track-product={product}>
      {children}
    </div>
  )
}
