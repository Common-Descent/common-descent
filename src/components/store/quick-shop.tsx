'use client'
import { useRef, useState } from 'react'
import Link from '@/components/store/store-link'
import { useProductBySlug } from '@/components/providers/catalog'
import { WaitlistForm } from './waitlist-form'
import { Share } from './share'
import type { Product } from '@/lib/product'
import type { Size } from '@/content/products'
import { track } from '@/lib/analytics/tracker'
import { recordSignal } from '@/lib/personalization/client'

export function DropSignup({
  product,
  source,
  openGuide,
  selected,
  onPick,
}: {
  product: Product
  source: string
  openGuide?: () => void
  selected?: Size | null
  onPick?: (s: Size | null) => void
}) {
  const [localSize, setLocalSize] = useState<Size | null>(null)
  const size = selected === undefined ? localSize : selected
  const pick = onPick ?? setLocalSize
  const [joined, setJoined] = useState(false)
  return (
    <div className="drop-form space-y-5">
      {!joined && (
        <fieldset>
          <legend className="sr-only">Preferred size</legend>
          <div className="flex justify-between items-center text-sm">
            <span>
              Preferred size <span className="text-ink/60">(optional)</span>
            </span>
            {openGuide && (
              <button type="button" className="link-under py-2" onClick={openGuide}>
                Size guide
              </button>
            )}
          </div>
          <div className="mt-2 flex gap-1.5">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                className="h-11 flex-1 cursor-pointer border border-ink/30 text-sm hover:border-ink aria-pressed:bg-ink aria-pressed:text-ivory"
                onClick={() => {
                  pick(s === size ? null : s)
                  if (s !== size) {
                    track('size_select', { product: product.slug, props: { size: s } })
                    recordSignal({ kind: 'size', slug: product.slug, size: s })
                  }
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <WaitlistForm source={source} product={product} size={size} cta="Notify me" onJoined={() => setJoined(true)} />
    </div>
  )
}

export function QuickShop({ slug }: { slug: string }) {
  const product = useProductBySlug(slug)
  const dialog = useRef<HTMLDialogElement>(null)
  if (!product) return null
  return (
    <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink/15 pt-4">
      <button
        className="btn btn-ink"
        aria-label={'Notify me about ' + product.name}
        onClick={() => dialog.current?.showModal()}
      >
        Notify me
      </button>
      <Share title={product.name} slug={slug} photo={product.customGallery ? product.images[0].src : undefined} />
      <dialog
        ref={dialog}
        aria-label={product.name}
        className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-md bg-paper p-6 text-left text-ink backdrop:bg-ink/55 sm:mb-auto sm:p-9"
      >
        <div className="flex items-center justify-between">
          <p className="eyebrow text-[#894810]">Coming soon</p>
          <button className="size-11 text-2xl" aria-label="Close" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <h3 className="display mt-2 text-4xl">{product.name}</h3>
        <p className="mb-7 mt-3 text-sm">Get one email when this piece drops.</p>
        <DropSignup product={product} source="card" />
        <Link
          href={'/products/' + slug}
          className="link-under mt-7 inline-block text-sm"
          onClick={() => dialog.current?.close()}
        >
          View piece
        </Link>
      </dialog>
    </div>
  )
}
