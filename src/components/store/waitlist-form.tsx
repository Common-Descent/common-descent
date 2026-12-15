'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { getVisitorId, track } from '@/lib/analytics/tracker'
import { recordSignal, useProfile } from '@/lib/personalization/client'

type Props = {
  product?: { slug: string; name: string; tags: string[] } | null
  size?: string | null
  source: string
  tone?: 'light' | 'dark'
  cta?: string
  placeholder?: string
  /** Render a product-interest select (newsletter variant). */
  interests?: { slug: string; name: string }[]
  onJoined?: () => void
}

const EMAIL_KEY = 'cd_email'
const noSubscribe = () => () => {}
function readSavedEmail() {
  try {
    return localStorage.getItem(EMAIL_KEY) ?? ''
  } catch {
    return ''
  }
}

export function WaitlistForm({
  product,
  size,
  source,
  tone = 'light',
  cta = 'Join the waitlist',
  placeholder = 'Email address',
  interests,
  onJoined,
}: Props) {
  const id = useId()
  const profile = useProfile()
  // Prefill the email the visitor used before, without an effect.
  const saved = useSyncExternalStore(noSubscribe, readSavedEmail, () => '')
  const [typed, setEmail] = useState<string | null>(null)
  const email = typed ?? saved
  const [interest, setInterest] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const already = product ? profile.w.includes(product.slug) : false

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    setError('')
    const slug = product?.slug ?? (interest || null)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, product: slug, size: size ?? null, source, visitor_id: getVisitorId() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.')
      try {
        localStorage.setItem(EMAIL_KEY, email)
      } catch {}
      track(slug ? 'waitlist_join' : 'newsletter_join', {
        product: slug ?? undefined,
        label: source,
        props: { source, ...(size ? { size } : {}), created: Boolean(data.created) },
      })
      recordSignal({ kind: 'waitlist', slug, tags: product?.tags ?? [] })
      setState('done')
      onJoined?.()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  const dark = tone === 'dark'

  if (state === 'done' || (already && state === 'idle' && product)) {
    return (
      <div className={`border px-5 py-4 ${dark ? 'border-ivory/25 text-ivory' : 'border-ink/15'}`} role="status">
        <p className="serif text-xl italic">You’re on the list.</p>
        <p className={`mt-1 text-sm ${dark ? 'text-ivory/70' : 'text-taupe'}`}>
          {product
            ? `We’ll write once, before the ${product.name} is released${size ? ` — noted size ${size}` : ''}.`
            : 'We’ll write when there is something worth sharing. Never more.'}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="w-full" noValidate>
      <div className={`flex flex-col gap-2 ${interests ? '' : 'sm:flex-row'}`}>
        {interests && (
          <>
            <label htmlFor={`${id}-interest`} className="sr-only">
              Interested in
            </label>
            <select
              id={`${id}-interest`}
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className={`field appearance-none ${dark ? 'field-dark [&>option]:text-ink' : ''}`}
            >
              <option value="">Everything from Common Descent</option>
              {interests.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </>
        )}
        <div className={`flex w-full gap-2 ${interests ? 'flex-col sm:flex-row' : 'contents'}`}>
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <input
            id={`${id}-email`}
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder={placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`field ${dark ? 'field-dark' : ''}`}
          />
          <button
            type="submit"
            disabled={state === 'sending' || !email}
            className={`btn shrink-0 ${dark ? 'btn-ivory' : 'btn-ink'}`}
            data-track={`waitlist:${source}`}
            data-track-product={product?.slug}
          >
            {state === 'sending' ? 'Adding…' : cta}
          </button>
        </div>
      </div>
      <p className={`mt-3 text-xs ${state === 'error' ? (dark ? 'text-[#f0b9a8]' : 'text-oxblood') : dark ? 'text-ivory/55' : 'text-taupe'}`} aria-live="polite">
        {state === 'error' ? error : 'One email before release. Unsubscribe anytime.'}
      </p>
    </form>
  )
}
