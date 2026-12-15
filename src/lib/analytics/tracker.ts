'use client'

/**
 * First-party analytics tracker.
 *
 * - Visitor id (1 year) and session id (30 min inactivity) in localStorage/cookies.
 * - One page_view row per route with *active* attention time (visible tab +
 *   recent interaction) and max scroll depth, updated in place as you stay.
 * - Interaction events (clicks, sizes, bag, waitlist, personalised exposures).
 * - Batched to /api/track every 10 s and via sendBeacon when the page hides.
 */

import { readCookie, safeLocal, saveLocal, uuid, writeCookie } from '@/lib/browser'
import { trackingAllowed } from '@/lib/consent'
import { getProfile, recordSignal, setFirstTouch } from '@/lib/personalization/client'
import { snapshot } from '@/lib/personalization/profile'
import type { EventType } from './events'

const ENDPOINT = '/api/track'
const SESSION_KEY = 'cd_session'
const VISITOR_COOKIE = 'cd_vid'
const SESSION_TIMEOUT = 30 * 60_000
const IDLE_AFTER = 30_000
const FLUSH_EVERY = 10_000

type TrackEvent = {
  type: EventType
  path: string
  product?: string
  label?: string
  value?: number
  props?: Record<string, string | number | boolean | null>
  ts: string
}

type PageView = {
  id: string
  path: string
  title?: string
  product?: string
  tags?: string[]
  referrer?: string
  started_at: string
  active_ms: number
  max_scroll: number
}

type SessionInfo = {
  id: string
  last: number
  landing_path: string
  referrer?: string
  referrer_host?: string
  utm?: Record<string, string>
}

let started = false
let listening=false
let queue: TrackEvent[] = []
const dirtyViews = new Map<string, PageView>()
let current: PageView | null = null
let lastActivity = Date.now()
let lastTick = Date.now()
let session: SessionInfo | null = null
let visitorId: string | null = null
const exposed = new Set<string>()

export function getVisitorId(): string | null {
  if (visitorId) return visitorId
  if (typeof window === 'undefined') return null
  visitorId = readCookie(VISITOR_COOKIE) ?? localStorage.getItem(VISITOR_COOKIE) ?? null
  return visitorId
}

function ensureVisitor(): string {
  let id = getVisitorId()
  if (!id) {
    id = uuid()
    visitorId = id
  }
  try {
    localStorage.setItem(VISITOR_COOKIE, id)
  } catch {}
  writeCookie(VISITOR_COOKIE, id, 365)
  return id
}

function utmFrom(search: string) {
  const params = new URLSearchParams(search)
  const utm: Record<string, string> = {}
  for (const k of ['source', 'medium', 'campaign', 'content', 'term']) {
    const v = params.get(`utm_${k}`)
    if (v) utm[k] = v.slice(0, 120)
  }
  return Object.keys(utm).length ? utm : undefined
}

function ensureSession(): SessionInfo {
  const now = Date.now()
  const stored = session ?? safeLocal<SessionInfo | null>(SESSION_KEY, null)
  if (stored && now - stored.last < SESSION_TIMEOUT) {
    session = { ...stored, last: now }
  } else {
    const ref = document.referrer
    let host: string | undefined
    try {
      const u = new URL(ref)
      host = u.host === location.host ? undefined : u.host.replace(/^www\./, '')
    } catch {}
    const utm = utmFrom(location.search)
    session = {
      id: uuid(),
      last: now,
      landing_path: location.pathname,
      referrer: host ? ref.slice(0, 500) : undefined,
      referrer_host: host,
      utm,
    }
    recordSignal({ kind: 'visit' })
    setFirstTouch(utm?.source ?? host ?? 'direct')
    if (utm) {
      const terms = [utm.campaign, utm.content, utm.term]
        .filter(Boolean)
        .flatMap((s) => s!.toLowerCase().split(/[^a-z0-9]+/))
        .filter((s) => s.length > 2)
      if (terms.length) recordSignal({ kind: 'campaign', terms })
    }
  }
  saveLocal(SESSION_KEY, session)
  return session
}

function markActive() {
  lastActivity = Date.now()
  if (session && Date.now() - session.last > 60_000) ensureSession()
}

function onScroll() {
  markActive()
  if (!current) return
  const doc = document.documentElement
  const depth = Math.round(((window.scrollY + window.innerHeight) / Math.max(doc.scrollHeight, 1)) * 100)
  if (depth > current.max_scroll) {
    current.max_scroll = Math.min(100, depth)
    dirtyViews.set(current.id, current)
  }
}

function tick() {
  const now = Date.now()
  const elapsed = Math.min(now - lastTick, 5000)
  lastTick = now
  if (!current || document.visibilityState !== 'visible') return
  if (now - lastActivity > IDLE_AFTER) return
  current.active_ms += elapsed
  dirtyViews.set(current.id, current)
}

function payload() {
  const s = ensureSession()
  return {
    visitor_id: ensureVisitor(),
    session_id: s.id,
    session: {
      landing_path: s.landing_path,
      referrer: s.referrer,
      referrer_host: s.referrer_host,
      utm: s.utm,
    },
    profile: snapshot(getProfile()),
    events: queue,
    views: [...dirtyViews.values()].map(({ tags: _tags, ...v }) => v),
  }
}

export function flush(beacon = false) {
  if (!started || !trackingAllowed()) return
  if (!queue.length && !dirtyViews.size) return
  const body = JSON.stringify(payload())
  queue = []
  dirtyViews.clear()
  if (process.env.NODE_ENV !== 'production') console.debug('[cd:track]', JSON.parse(body))
  if (beacon && navigator.sendBeacon) {
    navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }))
    return
  }
  fetch(ENDPOINT, { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(
    () => {},
  )
}

function finishView() {
  if (!current) return
  if (current.product) {
    recordSignal({ kind: 'dwell', slug: current.product, tags: current.tags ?? [], ms: current.active_ms })
  }
  dirtyViews.set(current.id, current)
}

function onClick(e: MouseEvent) {
  markActive()
  const target = e.target as HTMLElement | null
  if (!target?.closest) return
  const el = target.closest<HTMLElement>('[data-track], a, button, [role="button"]')
  if (!el || el.dataset.trackIgnore !== undefined) return
  const slotEl = el.closest<HTMLElement>('[data-track-slot]')
  let label = el.dataset.track
  if (!label) {
    const text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)
    const href = el instanceof HTMLAnchorElement ? el.getAttribute('href') : null
    label = [text || el.tagName.toLowerCase(), href ? `→ ${href}` : ''].filter(Boolean).join(' ')
  }
  const props: TrackEvent['props'] = {}
  if (slotEl?.dataset.trackSlot) props.slot = slotEl.dataset.trackSlot
  if (slotEl?.dataset.trackVariant) props.variant = slotEl.dataset.trackVariant
  if (el.dataset.trackVariant) props.variant = el.dataset.trackVariant
  track('click', { label, product: el.dataset.trackProduct ?? slotEl?.dataset.trackProduct, props })
}

export function startTracker() {
  if (started || typeof window === 'undefined' || !trackingAllowed()) return
  started = true
  ensureVisitor()
  ensureSession()
  if(listening)return
  listening=true
  window.addEventListener('pointerdown', markActive, { passive: true })
  window.addEventListener('keydown', markActive, { passive: true })
  window.addEventListener('pointermove', markActive, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('click', onClick, { capture: true })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true)
    else {
      lastTick = Date.now()
      markActive()
    }
  })
  window.addEventListener('pagehide', () => {
    finishView()
    flush(true)
  })
  window.setInterval(tick, 1000)
  window.setInterval(() => flush(false), FLUSH_EVERY)
}

export function stopTracker() {
  visitorId = null
  current = null
  session = null
  queue = []
  dirtyViews.clear()
  started = false
}

/** Call on every route change. */
export function trackPage(path: string, opts: { product?: string; tags?: string[]; title?: string } = {}) {
  if (!started) return
  finishView()
  exposed.clear()
  current = {
    id: uuid(),
    path,
    title: opts.title ?? document.title,
    product: opts.product,
    tags: opts.tags,
    referrer: current ? current.path : document.referrer ? document.referrer.slice(0, 500) : undefined,
    started_at: new Date().toISOString(),
    active_ms: 0,
    max_scroll: 0,
  }
  lastActivity = Date.now()
  lastTick = Date.now()
  dirtyViews.set(current.id, current)
  if (opts.product) recordSignal({ kind: 'view', slug: opts.product, tags: opts.tags ?? [] })
  onScroll()
  flush(false)
}

export function track(
  type: EventType,
  data: { product?: string; label?: string; value?: number; props?: TrackEvent['props'] } = {},
) {
  if (!started) return
  queue.push({ type, path: location.pathname, ts: new Date().toISOString(), ...data })
  if (queue.length >= 20) flush(false)
}

/** Log that a personalised slot rendered a variant (once per page). */
export function trackExposure(slot: string, variant: string, product?: string) {
  const key = `${slot}|${variant}`
  if (exposed.has(key)) return
  exposed.add(key)
  track('exposure', { product, props: { slot, variant } })
}
