'use client'

import { Select } from '@/components/select'
import Link from '@/components/store/store-link'
import { useId, useState } from 'react'
import { track } from '@/lib/analytics/tracker'
import { recordSignal } from '@/lib/personalization/client'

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
  const [receiptFailed, setReceiptFailed] = useState(false)
  const [email, setEmail] = useState('')
  const [interest, setInterest] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError('')
    const slug = product?.slug ?? (interest || null)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, product: slug, size: size ?? null, source }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.')

      track(slug ? 'waitlist_join' : 'newsletter_join', {
        product: slug ?? undefined,
        label: source,
        props: { source, ...(size ? { size } : {}) },
      })
      recordSignal({ kind: 'waitlist', slug, tags: product?.tags ?? [] })
      setReceiptFailed(Boolean(data.receiptFailed))
      setState('done')
      onJoined?.()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  const dark = tone === 'dark'

  if (state === 'done') {
    return (
      <div className={`border px-5 py-4 ${dark ? 'border-ivory/25 text-ivory' : 'border-ink/15'}`} role="status">
        <p className="serif text-xl italic">You’re on the list.</p>
        <p className={`mt-1 text-sm ${dark ? 'text-ivory/70' : 'text-taupe'}`}>
          {receiptFailed
            ? 'Your signup is saved, but we couldn’t send the confirmation email.'
            : source === 'checkout'
              ? 'We’ll write when checkout opens.'
              : product || interest
                ? 'We’ll write when this piece is available.'
                : 'We’ll write before each new release.'}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className={`flex flex-col gap-2 ${interests ? '' : 'sm:flex-row'}`}>
        {interests && (
          <div className={dark ? 'text-ivory' : undefined}>
            <label htmlFor={`${id}-interest`} className="sr-only">
              Interested in
            </label>
            <Select
              id={`${id}-interest`}
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className={`field max-[350px]:text-sm ${dark ? 'field-dark [&>option]:text-ink' : ''}`}
            >
              <option value="">Everything from Common Descent</option>
              {interests.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div className={`flex w-full gap-2 ${interests ? 'flex-col sm:flex-row' : 'contents'}`}>
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoCapitalize="none"
            required
            autoComplete="email"
            enterKeyHint="send"
            placeholder={placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`field min-w-0 !text-base ${dark ? 'field-dark' : ''}`}
          />
          <button
            type="submit"
            disabled={state === 'sending'}
            className={`btn shrink-0 ${dark ? 'btn-ivory' : 'btn-ink'}`}
            data-track={`waitlist:${source}`}
            data-track-product={product?.slug}
          >
            {state === 'sending' ? 'Adding…' : cta}
          </button>
        </div>
      </div>
      <p
        className={`mt-3 text-xs ${state === 'error' ? (dark ? 'text-[#f0b9a8]' : 'text-oxblood') : dark ? 'text-ivory/80' : 'text-taupe'}`}
        aria-live="polite"
      >
        {state === 'error'
          ? error
          : source === 'checkout'
            ? 'One opening notice. Unsubscribe anytime.'
            : product || interest
              ? 'Email me when this piece drops. Unsubscribe anytime.'
              : 'Email me about each release. Unsubscribe anytime.'}
      </p>
      <Link href="/privacy" className="text-xs link-under">
        Privacy policy
      </Link>
    </form>
  )
}
