'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Emblem } from '@/components/brand/marks'
import { useCatalog } from '@/components/providers/catalog'
import { track } from '@/lib/analytics/tracker'
import { cart, MAX_ITEM_QTY, useCart, useCartOpen } from '@/lib/cart'
import { formatPrice } from '@/lib/product'
import { WaitlistForm } from './waitlist-form'

type CheckoutState = { kind: 'idle' } | { kind: 'loading' } | { kind: 'unavailable' } | { kind: 'error'; message: string; problems?: string[] }

export function CartDrawer() {
  const open = useCartOpen()
  const items = useCart()
  const products = useCatalog()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [checkout, setCheckout] = useState<CheckoutState>({ kind: 'idle' })

  const lines = items
    .map((i) => ({ ...i, product: products.find((p) => p.slug === i.slug) }))
    .filter((l): l is typeof l & { product: NonNullable<typeof l.product> } => Boolean(l.product))
  const subtotal = lines.reduce((s, l) => s + l.product.priceCents * l.qty, 0)
  const count = lines.reduce((n, l) => n + l.qty, 0)

  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Reset the checkout message whenever the drawer closes.
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) setCheckout({ kind: 'idle' })
  }

  async function startCheckout() {
    setCheckout({ kind: 'loading' })
    track('checkout_start', { value: subtotal / 100, props: { items: count } })
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items: lines.map((l) => ({ slug: l.slug, size: l.size, qty: l.qty })) }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.url) {
        window.location.assign(data.url)
        return
      }
      if (data.error === 'checkout_unavailable') {
        track('checkout_unavailable', { value: subtotal / 100 })
        setCheckout({ kind: 'unavailable' })
        return
      }
      setCheckout({
        kind: 'error',
        message: data.error === 'unavailable_items' ? 'Some pieces in your bag are no longer available:' : 'Checkout could not start. Please try again.',
        problems: data.problems,
      })
    } catch {
      setCheckout({ kind: 'error', message: 'Checkout could not start. Please check your connection.' })
    }
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? 'visible' : 'invisible'}`} aria-hidden={!open}>
      <button
        aria-label="Close bag"
        tabIndex={-1}
        onClick={() => cart.setOpen(false)}
        className={`absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
        data-track-ignore
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-ivory shadow-2xl transition-transform duration-500 ease-[var(--ease-lux)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-ink/10 px-6">
          <p className="eyebrow tabular">Your bag ({count})</p>
          <button ref={closeRef} onClick={() => cart.setOpen(false)} className="eyebrow link-line">
            Close
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
            <Emblem decorative className="w-28 text-ink/80" />
            <p className="display mt-8 text-4xl">Your bag is empty</p>
            <p className="mt-3 max-w-xs text-sm text-taupe">Chapter One is two pieces, made with care. Begin there.</p>
            <Link href="/shop" onClick={() => cart.setOpen(false)} className="btn btn-ink mt-8">
              Explore Chapter One
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={`${l.slug}-${l.size}`} className="flex gap-4 py-6">
                  <Link
                    href={`/products/${l.slug}`}
                    onClick={() => cart.setOpen(false)}
                    className="relative block aspect-[4/5] w-24 shrink-0 overflow-hidden bg-stone/40"
                  >
                    <Image src={l.product.images[0].src} alt={l.product.images[0].alt} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="serif text-xl leading-tight">{l.product.name}</p>
                        <p className="mt-1 text-xs text-taupe">
                          {l.product.colorway} · Size {l.size}
                        </p>
                      </div>
                      <p className="tabular text-sm">{formatPrice(l.product.priceCents * l.qty, l.product.currency)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-ink/20">
                        <button
                          className="h-8 w-8 text-lg leading-none"
                          aria-label="Decrease quantity"
                          onClick={() => cart.setQty(l.slug, l.size, l.qty - 1)}
                          data-track="bag:qty-down"
                        >
                          −
                        </button>
                        <span className="tabular w-6 text-center text-sm">{l.qty}</span>
                        <button
                          className="h-8 w-8 text-lg leading-none disabled:opacity-30"
                          aria-label="Increase quantity"
                          disabled={l.qty >= MAX_ITEM_QTY}
                          onClick={() => cart.setQty(l.slug, l.size, l.qty + 1)}
                          data-track="bag:qty-up"
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="eyebrow link-line text-taupe"
                        onClick={() => {
                          cart.remove(l.slug, l.size)
                          track('remove_from_cart', { product: l.slug, props: { size: l.size } })
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink/10 bg-paper px-6 pb-6 pt-5">
              <div className="flex items-baseline justify-between">
                <p className="eyebrow">Subtotal</p>
                <p className="serif tabular text-2xl">{formatPrice(subtotal)}</p>
              </div>
              <p className="mt-1 text-xs text-taupe">Shipping and taxes are calculated at checkout.</p>

              {checkout.kind === 'unavailable' ? (
                <div className="mt-5 space-y-4">
                  <div className="border border-ink/15 p-4">
                    <p className="serif text-xl italic">Checkout opens soon.</p>
                    <p className="mt-1 text-sm text-taupe">
                      Your bag is saved on this device. Leave your email and we’ll tell you the moment orders open.
                    </p>
                  </div>
                  <WaitlistForm source="checkout" cta="Notify me" />
                </div>
              ) : (
                <>
                  {checkout.kind === 'error' && (
                    <div className="mt-4 text-sm text-oxblood" role="alert">
                      <p>{checkout.message}</p>
                      {checkout.problems && (
                        <ul className="mt-1 list-disc pl-5">
                          {checkout.problems.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  <button
                    onClick={startCheckout}
                    disabled={checkout.kind === 'loading'}
                    className="btn btn-ink mt-5 w-full"
                    data-track="bag:checkout"
                  >
                    {checkout.kind === 'loading' ? 'One moment…' : 'Checkout'}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
