'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { WaitlistForm } from '@/components/store/waitlist-form'
import { track } from '@/lib/analytics/tracker'
import { cart } from '@/lib/cart'
import { recordSignal, useProfile } from '@/lib/personalization/client'
import { formatPrice, sizeAvailable, statusLabel, type Product } from '@/lib/product'
import type { Size } from '@/content/products'
import { SizeGuide } from './size-guide'

export function BuyBox({ product }: { product: Product }) {
  const profile = useProfile()
  const [picked, setPicked] = useState<Size | null>(null)
  const [guide, setGuide] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [added, setAdded] = useState(false)
  const sizesRef = useRef<HTMLFieldSetElement>(null)

  const live = product.status === 'live'
  const price = formatPrice(product.priceCents, product.currency)

  // Until the visitor picks, pre-select their usual size (learned on any product).
  const usual = profile.s as Size | undefined
  const usualOk = usual !== undefined && product.sizes.includes(usual) && (!live || sizeAvailable(product, usual))
  const size = picked ?? (usualOk ? usual : null)
  const remembered = picked === null && size !== null

  const sizeOk = size ? sizeAvailable(product, size) : false
  const soldOutSize = live && size !== null && !sizeOk

  const choose = useCallback(
    (s: Size) => {
      setPicked(s)
      setNudge(false)
      track('size_select', { product: product.slug, props: { size: s } })
      recordSignal({ kind: 'size', slug: product.slug, size: s })
    },
    [product.slug],
  )

  const openGuide = () => {
    setGuide(true)
    track('size_guide_open', { product: product.slug })
    recordSignal({ kind: 'size_guide', slug: product.slug })
  }

  const add = () => {
    if (!size) {
      setNudge(true)
      sizesRef.current?.querySelector('button')?.focus()
      return
    }
    cart.add(product.slug, size)
    track('add_to_cart', { product: product.slug, value: product.priceCents / 100, label: product.name, props: { size, qty: 1 } })
    recordSignal({ kind: 'cart', slug: product.slug, tags: product.tags })
    setAdded(true)
    window.setTimeout(() => cart.setOpen(true), 250)
    window.setTimeout(() => setAdded(false), 2400)
  }

  const fitRow = product.measurements.find((r) => r.name.startsWith('Chest'))

  return (
    <div id="buy" className="scroll-mt-28">
      <nav aria-label="Breadcrumb" className="eyebrow flex gap-2 text-taupe">
        <Link href="/shop" className="link-line">
          Shop
        </Link>
        <span aria-hidden>/</span>
        <span>{product.category}</span>
      </nav>

      <div className="mt-8 flex items-center justify-between">
        <p className="eyebrow tabular">{product.styleCode}</p>
        <span className={`eyebrow px-2.5 py-1.5 !text-[9.5px] ${live ? 'bg-bone text-ink' : 'bg-ink text-ivory'}`}>
          {statusLabel(product)}
        </span>
      </div>
      <h1 className="display mt-4 text-[clamp(2.75rem,4vw,3.75rem)]">{product.name}</h1>
      <div className="mt-4 flex items-center gap-3">
        <p className="text-sm text-taupe">{product.colorway}</p>
        <div className="flex -space-x-1" aria-label="Palette">
          {product.palette.map((c) => (
            <span key={c.hex} title={c.name} className="h-3.5 w-3.5 rounded-full ring-2 ring-ivory" style={{ background: c.hex }} />
          ))}
        </div>
      </div>
      <p className="serif tabular mt-5 text-2xl">{live ? price : product.launchLabel ?? 'Coming soon'}</p>
      <p className="mt-5 text-[15px] leading-relaxed text-ink/75">{product.summary}</p>

      <fieldset ref={sizesRef} className="mt-9" aria-describedby="size-help">
        <div className="flex items-baseline justify-between">
          <legend className="eyebrow">
            {live ? 'Size' : 'Preferred size'}
            {!live && <span className="ml-2 normal-case tracking-normal text-taupe">(optional)</span>}
            {size && <span className="ml-3 text-taupe">— {size}</span>}
          </legend>
          <button type="button" onClick={openGuide} className="eyebrow link-under text-taupe hover:text-ink">
            Size guide
          </button>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-1.5">
          {product.sizes.map((s) => {
            const available = !live || sizeAvailable(product, s)
            const selected = size === s
            return (
              <button
                key={s}
                type="button"
                onClick={() => choose(s)}
                aria-pressed={selected}
                aria-label={`${s}${available ? '' : ' — sold out, notify me'}`}
                className={`relative h-12 text-[13px] font-medium transition-colors duration-300 ${
                  selected ? 'bg-ink text-ivory' : 'border border-ink/20 hover:border-ink'
                } ${available ? '' : 'text-ink/35 line-through decoration-ink/30'} ${selected && !available ? '!text-ivory/60' : ''} ${
                  nudge ? 'border-oxblood' : ''
                }`}
              >
                {s}
              </button>
            )
          })}
        </div>
        <p id="size-help" className={`mt-3 min-h-5 text-xs ${nudge ? 'text-oxblood' : 'text-taupe'}`} aria-live="polite">
          {nudge
            ? 'Please choose a size.'
            : remembered
              ? `Your usual size, carried over — change it any time.`
              : `${product.fit.label} fit. Finished chest ${fitRow ? fitRow.values.M * 2 : ''} cm in M.`}
        </p>
      </fieldset>

      <div id="buy-cta" className="mt-5">
        {live && !soldOutSize ? (
          <button onClick={add} className="btn btn-ink w-full" data-track="pdp:add-to-bag" data-track-product={product.slug}>
            {added ? 'Added to your bag' : size ? `Add to bag — ${price}` : 'Add to bag'}
          </button>
        ) : (
          <div>
            <p className="mb-3 text-sm text-ink/75">
              {soldOutSize
                ? `Size ${size} is sold out. Leave your email and we’ll let you know when it returns.`
                : product.status === 'sold_out'
                  ? 'This piece is sold out. Leave your email to hear if it returns.'
                  : 'Not yet released. Join the waitlist for first access — we’ll write once, before it goes on sale.'}
            </p>
            <WaitlistForm
              product={{ slug: product.slug, name: product.name, tags: product.tags }}
              size={size}
              source={soldOutSize ? 'pdp-size' : 'pdp'}
              cta={soldOutSize || product.status === 'sold_out' ? 'Notify me' : 'Join the waitlist'}
            />
          </div>
        )}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 text-xs text-taupe">
        <li className="flex items-center gap-2">
          <Dot /> Spare buttons included
        </li>
        <li className="flex items-center gap-2">
          <Dot /> Measured after finishing
        </li>
      </ul>

      <div className="mt-10 border-b border-ink/15">
        <Accordion title="Details & fit" product={product.slug} defaultOpen>
          <ul className="space-y-2">
            {product.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <Dot className="mt-2" /> {h}
              </li>
            ))}
          </ul>
          <p className="mt-4">{product.fit.note}</p>
        </Accordion>
        <Accordion title="Materials" product={product.slug}>
          <Specs rows={product.materials} />
        </Accordion>
        <Accordion title="Construction" product={product.slug}>
          <Specs rows={product.construction} />
        </Accordion>
        <Accordion title="Measurements" product={product.slug}>
          <dl className="tabular grid grid-cols-2 gap-x-6 gap-y-2">
            {product.measurements
              .filter((m) => !m.approx)
              .map((m) => (
                <div key={m.name} className="flex justify-between border-b border-ink/10 py-1.5">
                  <dt>{m.name}</dt>
                  <dd>{m.values[size ?? 'M']} cm</dd>
                </div>
              ))}
          </dl>
          <p className="mt-3 text-xs text-taupe">
            Size {size ?? 'M'} shown.{' '}
            <button onClick={openGuide} className="link-under">
              All sizes and size advice
            </button>
          </p>
        </Accordion>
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
        <Accordion title="Shipping & returns" product={product.slug}>
          <p>Delivery options and costs are shown at checkout before you pay.</p>
          <p className="mt-2">
            Questions about sizing, delivery or returns? See{' '}
            <Link href="/client-care" className="link-under">
              Client care
            </Link>
            .
          </p>
        </Accordion>
      </div>

      <SizeGuide
        slug={product.slug}
        name={product.name}
        fitNote={product.fit.note}
        rows={product.measurements}
        open={guide}
        onClose={() => setGuide(false)}
        selected={size}
        onSelect={choose}
      />
      <StickyBar product={product} price={price} live={live} size={size} onAdd={add} />
    </div>
  )
}

function Dot({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`inline-block h-1 w-1 shrink-0 rounded-full bg-current opacity-60 ${className}`} />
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

function Accordion({ title, product, defaultOpen, children }: { title: string; product: string; defaultOpen?: boolean; children: ReactNode }) {
  return (
    <details className="group border-t border-ink/15" open={defaultOpen}>
      <summary
        className="eyebrow flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden"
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

function StickyBar({
  product,
  price,
  live,
  size,
  onAdd,
}: {
  product: Product
  price: string
  live: boolean
  size: Size | null
  onAdd: () => void
}) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const target = document.getElementById('buy-cta')
    if (!target) return
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(target)
    return () => io.disconnect()
  }, [])

  const toBuy = () => document.getElementById('buy')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-ivory/95 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-lux)] ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!show}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3 md:px-10">
        <div className="min-w-0">
          <p className="serif truncate text-lg leading-tight">{product.name}</p>
          <p className="tabular text-xs text-taupe">
            {live ? price : statusLabel(product)}
            {size ? ` · Size ${size}` : ''}
          </p>
        </div>
        {live && size && sizeAvailable(product, size) ? (
          <button onClick={onAdd} className="btn btn-ink h-11 px-6" tabIndex={show ? 0 : -1} data-track="sticky:add-to-bag" data-track-product={product.slug}>
            Add to bag
          </button>
        ) : (
          <button onClick={toBuy} className="btn btn-ink h-11 px-6" tabIndex={show ? 0 : -1} data-track="sticky:to-buy" data-track-product={product.slug}>
            {live ? 'Select size' : 'Join waitlist'}
          </button>
        )}
      </div>
    </div>
  )
}
