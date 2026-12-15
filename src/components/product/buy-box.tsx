'use client'
import Link from '@/components/store/store-link'
import type { Size } from '@/content/products'
import { useState, type ReactNode } from 'react'
import { DropSignup } from '@/components/store/quick-shop'
import { Share } from '@/components/store/share'
import { track } from '@/lib/analytics/tracker'
import type { Product } from '@/lib/product'
import { SizeGuide } from './size-guide'
export function BuyBox({ product }: { product: Product }) {
  const [size, setSize] = useState<Size | null>(null)
  const [guide, setGuide] = useState(false)
  function openGuide() {
    setGuide(true)
    track('size_guide_open', { product: product.slug })
  }
  return (
    <div id="buy" className="scroll-mt-32">
      <div className="flex items-center justify-between">
        <Link className="text-sm link-line text-ink/70" href="/shop">
          ← Chapter One
        </Link>
        <Share
          title={product.name}
          slug={product.slug}
          photo={product.customGallery ? product.images[0].src : undefined}
        />
      </div>
      <h1 className="display mt-5 text-[clamp(2rem,3vw,3.35rem)]">{product.name}</h1>
      <div className="flex items-center gap-3 mt-2 text-sm">
        {product.palette.length > 0 && (
          <span className="flex -space-x-1" aria-hidden>
            {product.palette.map((c) => (
              <span key={c.hex} className="size-4 rounded-full ring-2 ring-paper" style={{ background: c.hex }} />
            ))}
          </span>
        )}
        {product.colorway}
      </div>
      <p className="mt-6 mb-5 leading-relaxed text-[15px] text-ink/80">{product.summary}</p>
      <div
        id="drop-alert"
        tabIndex={-1}
        className="scroll-mt-32 mb-4 border-t border-ink/15 pt-6 flex gap-2 items-center text-[#864a16] eyebrow"
      >
        <span className="size-1.5 rounded-full bg-gold" />
        Coming soon
      </div>
      <DropSignup
        product={product}
        source="product"
        selected={size}
        onPick={setSize}
        openGuide={product.measurements.length ? openGuide : undefined}
      />
      <div className="mt-6">
        {Boolean(product.fit.note || product.highlights.length) && (
          <Accordion title="Details & fit" product={product.slug}>
            <ul className="space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex gap-3">
                  <Dot className="mt-2" /> {h}
                </li>
              ))}
            </ul>
            <p className="mt-4">{product.fit.note}</p>
          </Accordion>
        )}
        {Boolean(product.materials.length) && (
          <Accordion title="Materials" product={product.slug}>
            <Specs rows={product.materials} />
          </Accordion>
        )}
        {Boolean(product.construction.length) && (
          <Accordion title="Construction" product={product.slug}>
            <Specs rows={product.construction} />
            {product.features.map((feature) => (
              <div key={feature.title} className="mt-5">
                <h3 className="font-medium text-ink">{feature.title}</h3>
                <p className="mt-1">{feature.body}</p>
              </div>
            ))}
          </Accordion>
        )}
        {Boolean(product.measurements.length) && (
          <Accordion title="Measurements" product={product.slug}>
            <dl className="tabular grid grid-cols-2 gap-x-6 gap-y-2">
              {product.measurements
                .filter((m) => !m.approx)
                .map((m) => (
                  <div key={m.name} className="flex justify-between border-b border-ink/10 py-1.5">
                    <dt>{m.name}</dt>
                    <dd>{m.values[size ?? (product.sizes.includes('M') ? 'M' : product.sizes[0])]} cm</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-3 text-xs text-taupe">
              Size {size ?? (product.sizes.includes('M') ? 'M' : product.sizes[0])} shown.{' '}
              <button onClick={openGuide} className="link-under">
                All sizes and size advice
              </button>
            </p>
          </Accordion>
        )}
        {Boolean(product.care.length) && (
          <Accordion title="Care" product={product.slug}>
            <ul className="space-y-2">
              {product.care.map((c) => (
                <li key={c} className="flex gap-3">
                  <Dot className="mt-2" /> {c}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-taupe">The garment label carries the final care instructions.</p>
          </Accordion>
        )}

        <Link className="link-under inline-block text-xs mt-4" href="/client-care#shipping">
          Shipping &amp; returns
        </Link>
      </div>
      <p className="mt-6 text-xs text-taupe">Style {product.styleCode}</p>
      <SizeGuide
        slug={product.slug}
        name={product.name}
        fitNote={product.fit.note}
        rows={product.measurements}
        open={guide}
        onClose={() => setGuide(false)}
        sizes={product.sizes}
        selected={size}
        onSelect={(s) => {
          if (product.sizes.includes(s)) {
            setSize(s)
            setGuide(false)
          }
        }}
      />
    </div>
  )
}

function Dot({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`inline-block h-1 w-1 shrink-0 rounded-full bg-current opacity-60 ${className}`} />
  )
}

function Specs({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="space-y-3">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[7.5rem_1fr] gap-4">
          <dt className="eyebrow pt-1 !text-[10px] text-taupe">{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Accordion({
  title,
  product,
  defaultOpen,
  children,
}: {
  title: string
  product: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  return (
    <details className="group border-t border-ink/15" open={defaultOpen}>
      <summary
        className="text-[15px] font-medium flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden"
        onClick={(e) => {
          const details = e.currentTarget.parentElement as HTMLDetailsElement
          if (!details.open) track('accordion_open', { product, label: title })
        }}
        data-track-ignore
      >
        {title}
        <span aria-hidden className="text-base font-light transition-transform duration-300 group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="pb-6 text-sm leading-relaxed text-ink/75">{children}</div>
    </details>
  )
}
