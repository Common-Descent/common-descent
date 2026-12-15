import 'server-only'

/**
 * Best-effort, per-instance fixed-window limiter. Good enough to blunt casual
 * abuse of public endpoints; swap for a shared store (e.g. Upstash) at scale.
 */
const buckets = new Map<string, { count: number; reset: number }>()

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const b = buckets.get(key)
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs })
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k)
    }
    return true
  }
  b.count += 1
  return b.count <= limit
}
