/**
 * The visitor's personalization profile.
 *
 * Built in the browser from first-party behaviour, persisted to localStorage
 * and mirrored into a compact cookie (`cd_p`) so the server can tailor the
 * first render. A snapshot is also sent with analytics so the admin can see
 * what the storefront believes about each visitor.
 *
 * Shared by client and server: keep this file free of browser/server APIs.
 */

export const PROFILE_COOKIE = 'cd_p'
export const PROFILE_VERSION = 1
const HALF_LIFE_DAYS = 14
const MAX_KEYS = 10

export type Signal =
  | { kind: 'view'; slug: string; tags: string[] }
  | { kind: 'dwell'; slug: string; tags: string[]; ms: number }
  | { kind: 'image'; slug: string }
  | { kind: 'size'; slug: string; size: string }
  | { kind: 'size_guide'; slug: string }
  | { kind: 'cart'; slug: string; tags: string[] }
  | { kind: 'waitlist'; slug: string | null; tags: string[] }
  | { kind: 'campaign'; terms: string[] }
  | { kind: 'visit' }

export type Profile = {
  v: number
  /** product affinity, decayed */
  p: Record<string, number>
  /** tag affinity, decayed */
  t: Record<string, number>
  /** visits (sessions) */
  n: number
  /** waitlisted product slugs */
  w: string[]
  /** product slugs currently in the bag */
  c: string[]
  /** preferred size */
  s?: string
  /** last product viewed */
  l?: string
  /** first-touch source */
  src?: string
  /** updated at, epoch seconds */
  u: number
}

export const emptyProfile = (): Profile => ({ v: PROFILE_VERSION, p: {}, t: {}, n: 0, w: [], c: [], u: 0 })

const round = (x: number) => Math.round(x * 100) / 100

function bump(map: Record<string, number>, key: string, by: number) {
  map[key] = round((map[key] ?? 0) + by)
}

function trim(map: Record<string, number>) {
  const entries = Object.entries(map)
    .filter(([, v]) => v >= 0.05)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_KEYS)
  return Object.fromEntries(entries)
}

/** Exponential decay so interests fade if a visitor stops engaging. */
export function decay(profile: Profile, nowSec: number): Profile {
  if (!profile.u) return { ...profile, u: nowSec }
  const days = Math.max(0, (nowSec - profile.u) / 86400)
  if (days < 0.01) return profile
  const f = Math.pow(0.5, days / HALF_LIFE_DAYS)
  const scale = (m: Record<string, number>) =>
    trim(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, round(v * f)])))
  return { ...profile, p: scale(profile.p), t: scale(profile.t), u: nowSec }
}

export function apply(profile: Profile, signal: Signal, nowSec: number): Profile {
  const next: Profile = decay(
    { ...profile, p: { ...profile.p }, t: { ...profile.t }, w: [...profile.w], c: [...profile.c] },
    nowSec,
  )
  const tagBump = (tags: string[], by: number) => tags.forEach((t) => bump(next.t, t, by))
  switch (signal.kind) {
    case 'visit':
      next.n += 1
      break
    case 'view':
      bump(next.p, signal.slug, 1)
      tagBump(signal.tags, 0.5)
      next.l = signal.slug
      break
    case 'dwell': {
      // +0.25 per 10s of active attention, capped at +2 per view
      const by = Math.min(2, Math.floor(signal.ms / 10000) * 0.25)
      if (by > 0) {
        bump(next.p, signal.slug, by)
        tagBump(signal.tags, by / 2)
      }
      break
    }
    case 'image':
      bump(next.p, signal.slug, 0.1)
      break
    case 'size':
      bump(next.p, signal.slug, 0.5)
      next.s = signal.size
      break
    case 'size_guide':
      bump(next.p, signal.slug, 0.5)
      break
    case 'cart':
      bump(next.p, signal.slug, 3)
      tagBump(signal.tags, 1)
      break
    case 'waitlist':
      if (signal.slug) {
        bump(next.p, signal.slug, 4)
        if (!next.w.includes(signal.slug)) next.w.push(signal.slug)
      }
      tagBump(signal.tags, 1)
      break
    case 'campaign':
      tagBump(signal.terms, 2)
      break
  }
  next.p = trim(next.p)
  next.t = trim(next.t)
  next.u = nowSec
  return next
}

export function topProduct(profile: Profile): string | undefined {
  const [first] = Object.entries(profile.p).sort((a, b) => b[1] - a[1])
  return first && first[1] >= 1 ? first[0] : undefined
}

export type Segment = 'newcomer' | 'browsing' | 'returning' | 'engaged' | 'waitlister' | 'cart-holder'

export function segmentOf(profile: Profile): Segment {
  const top = Math.max(0, ...Object.values(profile.p))
  if (profile.c.length) return 'cart-holder'
  if (profile.w.length) return 'waitlister'
  if (top >= 4) return 'engaged'
  if (profile.n >= 2) return 'returning'
  if (top > 0) return 'browsing'
  return 'newcomer'
}

/** Snapshot sent to analytics, so the admin can see the storefront's view of a visitor. */
export function snapshot(profile: Profile) {
  return {
    segment: segmentOf(profile),
    top: topProduct(profile),
    size: profile.s,
    visits: profile.n,
    products: profile.p,
    tags: profile.t,
    waitlist: profile.w,
    cart: profile.c,
    source: profile.src,
  }
}

// --- cookie encoding (base64url JSON, kept well under 1 KB) ----------------

function toBase64Url(s: string) {
  const b64 = typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64')
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(s: string) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  return typeof atob === 'function' ? decodeURIComponent(escape(atob(b64))) : Buffer.from(b64, 'base64').toString('utf8')
}

export function encodeProfile(profile: Profile): string {
  return toBase64Url(JSON.stringify(profile))
}

export function decodeProfile(raw: string | undefined | null): Profile {
  if (!raw) return emptyProfile()
  try {
    const parsed = JSON.parse(fromBase64Url(raw)) as Partial<Profile>
    if (parsed.v !== PROFILE_VERSION) return emptyProfile()
    return {
      ...emptyProfile(),
      ...parsed,
      p: parsed.p ?? {},
      t: parsed.t ?? {},
      w: Array.isArray(parsed.w) ? parsed.w.slice(0, 10) : [],
      c: Array.isArray(parsed.c) ? parsed.c.slice(0, 10) : [],
    }
  } catch {
    return emptyProfile()
  }
}
