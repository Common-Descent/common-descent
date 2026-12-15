'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cart } from '@/lib/cart'
import { Exposure } from './exposure'

export type ConciergeNote = {
  kind: 'now-live' | 'bag' | 'waitlisted' | 'resume'
  slug: string
  eyebrow: string
  title: string
  body: string
  cta: string
  image: { src: string; alt: string }
}

const DISMISS_KEY = 'cd_concierge_dismissed'

/** A quiet, dismissible note for returning visitors. Floats, so it never shifts layout. */
export function ConciergeCard({ note }: { note: ConciergeNote }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === note.kind) return
    } catch {}
    const t = window.setTimeout(() => setVisible(true), 1600)
    return () => window.clearTimeout(t)
  }, [note.kind])

  if (!visible) return null

  const dismiss = () => {
    setVisible(false)
    try {
      sessionStorage.setItem(DISMISS_KEY, note.kind)
    } catch {}
  }

  const action =
    note.kind === 'bag' ? (
      <button className="eyebrow link-under" onClick={() => cart.setOpen(true)} data-track={`concierge:${note.kind}`}>
        {note.cta}
      </button>
    ) : (
      <Link href={`/products/${note.slug}`} className="eyebrow link-under" data-track={`concierge:${note.kind}`}>
        {note.cta}
      </Link>
    )

  return (
    <Exposure
      slot="concierge"
      variant={`concierge:${note.kind}`}
      product={note.slug}
      className="fixed bottom-4 left-4 z-30 w-[calc(100%-2rem)] max-w-[360px] animate-rise"
    >
      <div className="flex gap-4 border border-ink/10 bg-paper p-3 pr-4 shadow-[0_20px_60px_-24px_rgb(22_32_22/0.4)]">
        <div className="relative aspect-square w-20 shrink-0 overflow-hidden bg-stone/40">
          <Image src={note.image.src} alt={note.image.alt} fill sizes="80px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1 py-1">
          <div className="flex items-start justify-between gap-2">
            <p className="eyebrow text-taupe">{note.eyebrow}</p>
            <button onClick={dismiss} aria-label="Dismiss" className="-mr-1 -mt-1 p-1 text-taupe hover:text-ink" data-track="concierge:dismiss">
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>
          <p className="serif mt-1.5 text-lg leading-tight">{note.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-taupe">{note.body}</p>
          <div className="mt-2.5">{action}</div>
        </div>
      </div>
    </Exposure>
  )
}
