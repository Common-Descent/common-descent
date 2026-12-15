import { z } from 'zod'
import { EVENT_TYPES } from '@/lib/analytics/events'
import { classify, clientIp, geoFromHeaders } from '@/lib/analytics/ua'
import { rateLimit } from '@/lib/rate-limit'
import { serviceClient } from '@/lib/supabase/clients'

const scalar = z.union([z.string().max(300), z.number(), z.boolean(), z.null()])

const Event = z.object({
  type: z.enum(EVENT_TYPES),
  path: z.string().max(500).optional(),
  product: z.string().max(120).optional(),
  label: z.string().max(200).optional(),
  value: z.number().finite().optional(),
  props: z.record(z.string().max(40), scalar).optional(),
  ts: z.string().max(40).optional(),
})

const View = z.object({
  id: z.uuid(),
  path: z.string().max(500),
  title: z.string().max(200).optional(),
  product: z.string().max(120).optional(),
  referrer: z.string().max(500).optional(),
  started_at: z.string().max(40).optional(),
  active_ms: z.number().min(0).max(14_400_000),
  max_scroll: z.number().min(0).max(100),
})

const Payload = z.object({
  visitor_id: z.uuid(),
  session_id: z.uuid(),
  session: z
    .object({
      landing_path: z.string().max(500).optional(),
      referrer: z.string().max(500).optional(),
      referrer_host: z.string().max(200).optional(),
      utm: z.record(z.string().max(20), z.string().max(120)).optional(),
    })
    .default({}),
  profile: z.record(z.string(), z.unknown()).optional(),
  events: z.array(Event).max(50).default([]),
  views: z.array(View).max(20).default([]),
})

const noContent = () => new Response(null, { status: 204 })

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > 64_000) {
    return new Response('Payload too large', { status: 413 })
  }
  if (
    request.headers.get('sec-gpc') === '1' ||
    !request.headers
      .get('cookie')
      ?.split(';')
      .some((c) => c.trim() === 'cd_consent=granted')
  )
    return noContent()
  if (request.headers.get('cookie')?.includes('cd_internal=1')) return noContent()

  const ua = classify(request.headers.get('user-agent'))
  if (ua.isBot) return noContent()

  if (!rateLimit(`track:${clientIp(request.headers)}`, 120, 60_000)) {
    return new Response('Too many requests', { status: 429 })
  }

  let json: unknown
  try {
    json = JSON.parse(await request.text())
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }
  const parsed = Payload.safeParse(json)
  if (!parsed.success) {
    return Response.json({ error: 'invalid_payload', issues: parsed.error.issues.slice(0, 5) }, { status: 400 })
  }

  const profile = parsed.data.profile
  const p = {
    ...parsed.data,
    profile: profile && JSON.stringify(profile).length < 4000 ? profile : undefined,
    context: {
      device: ua.device,
      browser: ua.browser,
      os: ua.os,
      ...geoFromHeaders(request.headers),
      is_bot: false,
    },
  }

  const client = serviceClient()
  if (!client) {
    // Supabase not configured yet: accept and drop, so local dev stays quiet.
    return noContent()
  }

  const { error } = await client.rpc('ingest', { p })
  if (error) {
    console.error('[track] ingest failed:', error.message)
    return new Response('Ingest failed', { status: 500 })
  }
  return noContent()
}
