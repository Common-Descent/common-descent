'use client'

import { Select } from '@/components/select'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { Size } from '@/content/products'
import { useCatalog } from '@/components/providers/catalog'
import { track } from '@/lib/analytics/tracker'
import { cart, MAX_ITEM_QTY, useCart, useCartOpen } from '@/lib/cart'
import { formatPrice, sizeAvailable } from '@/lib/product'
import { WaitlistForm } from './waitlist-form'

const close = () => cart.setOpen(false)

export function CartDrawer() {
  const open = useCartOpen()
  const items = useCart()
  const products = useCatalog()
  const drawer = useRef<HTMLDialogElement>(null)
  const lines = items.map((item) => ({ ...item, product: products.find((p) => p.slug === item.slug) }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + (l.product?.priceCents ?? 0) * l.qty, 0)

  useEffect(() => {
    const dialog = drawer.current!
    if (!open) {
      dialog.close()
      return
    }
    dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <dialog
      ref={drawer}
      aria-label="Your bag"
      onCancel={close}
      onClick={(e) => {
        if (e.target === drawer.current) close()
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[500px] bg-white text-neutral-900 backdrop:bg-black/40"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/10 bg-white px-5 py-3 md:px-8">
          <h2 className="font-serif text-3xl">Your bag ({count})</h2>
          <button className="min-h-11 text-sm underline underline-offset-4" onClick={close}>
            Close
          </button>
        </div>
        {count === 0 ? (
          <div className="p-5 text-center md:p-8">
            <Image
              src="/editorial/chapter-one-mobile.webp"
              alt="The Chapter One collection"
              width={1122}
              height={1402}
              className="h-[41dvh] w-full object-cover"
            />
            <h3 className="my-6 font-serif text-3xl">Your bag is empty</h3>
            <Link href="/shop" onClick={close} className="btn btn-ink w-full">
              Explore Chapter One
            </Link>
          </div>
        ) : (
          <div className="px-5 md:px-8">
            <ul className="divide-y divide-black/10">
              {lines.map(({ product: p, slug, size, qty }) => {
                const remove = () => {
                  cart.remove(slug, size)
                  track('remove_from_cart', { product: slug, props: { size, qty } })
                }
                if (!p)
                  return (
                    <li key={slug + size} className="py-5 text-sm">
                      {slug} is no longer listed.{' '}
                      <button className="underline" onClick={remove}>
                        Remove
                      </button>
                    </li>
                  )
                const limit = Math.min(MAX_ITEM_QTY, p.inventory[size as Size] ?? MAX_ITEM_QTY)
                const valid = sizeAvailable(p, size as Size) && limit >= qty
                return (
                  <li key={slug + size} className="flex gap-3 py-6 sm:gap-5">
                    <Link
                      href={'/products/' + slug}
                      onClick={close}
                      className="relative block aspect-[3/4] w-[31%] shrink-0 self-start"
                    >
                      <Image src={p.images[0].src} alt={p.name} fill sizes="140px" className="object-cover" />
                    </Link>
                    <div className="min-w-0 grow">
                      <div className="flex justify-between gap-2 text-sm font-medium">
                        <p>{p.name}</p>
                        <span>{formatPrice(p.priceCents * qty, p.currency)}</span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-600">{p.colorway}</p>
                      <label className="mt-2 flex items-center gap-2 text-sm">
                        Size
                        <Select
                          className="h-11 min-w-24 border-b border-black/25 pl-2"
                          value={size}
                          aria-label={'Size for ' + p.name}
                          onChange={(e) => {
                            const next = e.target.value as Size
                            cart.changeSize(slug, size, next, p.inventory[next] ?? MAX_ITEM_QTY)
                          }}
                        >
                          {!p.sizes.includes(size as Size) && <option disabled>{size}</option>}
                          {p.sizes.map((s) => {
                            const other = items.find((i) => i.slug === slug && i.size === s && s !== size)
                            return (
                              <option
                                key={s}
                                disabled={
                                  !sizeAvailable(p, s) ||
                                  qty + (other?.qty ?? 0) > Math.min(MAX_ITEM_QTY, p.inventory[s] ?? MAX_ITEM_QTY)
                                }
                              >
                                {s}
                              </option>
                            )
                          })}
                        </Select>
                      </label>
                      {!valid && (
                        <p className="text-xs text-oxblood">
                          This selection is unavailable. Update the size or quantity.
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-sm">
                        <div className="flex items-center border border-black/20">
                          <button
                            className="size-11 disabled:opacity-30"
                            aria-label="Decrease quantity"
                            disabled={qty === 1}
                            onClick={() => cart.setQty(slug, size, qty - 1)}
                          >
                            −
                          </button>
                          <span className="tabular">{qty}</span>
                          <button
                            className="size-11 disabled:opacity-30"
                            aria-label="Increase quantity"
                            disabled={!valid || qty >= limit}
                            onClick={() => cart.setQty(slug, size, qty + 1)}
                          >
                            +
                          </button>
                        </div>
                        <button className="min-h-11 text-xs underline" onClick={remove}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="flex justify-between border-t border-black/10 py-5 text-base" aria-live="polite">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal, lines.find((l) => l.product)?.product?.currency)}</span>
            </div>
          </div>
        )}
        <div className="mt-auto bg-[#f6f5f2] px-5 py-8 md:px-8">
          <h3 className="font-serif text-3xl">{count ? 'When orders open' : 'First access'}</h3>
          <p className="my-4 text-sm">
            {count
              ? 'Your bag is saved on this device. Get an email when checkout opens. Saving a piece does not reserve it.'
              : 'Get an email before each new release.'}
          </p>
          <WaitlistForm key={count ? 'checkout' : 'empty'} source={count ? 'checkout' : 'empty-bag'} cta="Notify me" />
          {count > 0 && (
            <button onClick={close} className="mt-4 min-h-11 text-sm underline underline-offset-4">
              Continue shopping
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
