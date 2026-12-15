import { launchOnly } from '@/lib/launch'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Emblem, Wordmark } from '@/components/brand/marks'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  if (launchOnly)
    return (
      <main className="grid min-h-svh place-items-center">
        <Link href="/" className="link-under">
          Return to Common Descent
        </Link>
      </main>
    )
  return (
    <main className="grain relative flex min-h-[100svh] flex-col bg-ink text-ivory">
      <div className="relative z-[2] flex justify-center px-5 pt-8">
        <Link href="/" aria-label="Common Descent — home">
          <Wordmark decorative className="w-44 text-ivory" />
        </Link>
      </div>
      <div className="relative z-[2] flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <Emblem decorative className="w-[min(50vw,260px)] text-ivory/80" />
        <p className="eyebrow mt-10 text-gold">404</p>
        <h1 className="display mt-4 text-[clamp(2.75rem,6vw,5rem)]">This thread leads nowhere.</h1>
        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ivory/65">
          The page you were looking for has moved, or never existed. The collection is this way.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/shop" className="btn btn-ivory">
            Shop Chapter One
          </Link>
          <Link href="/" className="btn btn-outline-dark">
            Return home
          </Link>
        </div>
      </div>
    </main>
  )
}
