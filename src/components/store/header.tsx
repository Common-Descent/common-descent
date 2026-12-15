'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Wordmark } from '@/components/brand/marks'
import { useCatalog } from '@/components/providers/catalog'
import { track } from '@/lib/analytics/tracker'
import { cart, useCart } from '@/lib/cart'

export function Header({ announcement }: { announcement: { full: string; short: string } }) {
  const pathname = usePathname()
  const overlay = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuAt, setMenuAt] = useState<string | null>(null)
  const menu = menuAt === pathname
  const items = useCart()
  const products = useCatalog()
  const count = items.reduce((n, i) => n + i.qty, 0)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : ''
  }, [menu])

  const solid = !overlay || scrolled || menu
  const openBag = () => {
    cart.setOpen(true)
    track('cart_open', { props: { count } })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`overflow-hidden bg-ink text-ivory/85 transition-[height] duration-500 ${scrolled && overlay ? 'h-0' : 'h-8'}`}
      >
        <p className="eyebrow flex h-8 items-center justify-center whitespace-nowrap px-4 text-center !text-[10px] !tracking-[0.2em] sm:!tracking-[0.24em]">
          <span className="sm:hidden">{announcement.short}</span>
          <span className="hidden sm:inline">{announcement.full}</span>
        </p>
      </div>
      <div
        className={`transition-[background-color,color,border-color] duration-500 ${
          solid ? 'border-b border-ink/10 bg-ivory/92 text-ink backdrop-blur-md' : 'border-b border-transparent text-ivory'
        }`}
      >
        <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 md:h-[72px] md:px-10">
          <nav className="flex items-center gap-8" aria-label="Primary">
            <button
              className="eyebrow -ml-1 flex items-center gap-2 p-1 md:hidden"
              onClick={() => setMenuAt(menu ? null : pathname)}
              aria-expanded={menu}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-2.5 w-5">
                <span className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${menu ? 'top-1 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${menu ? 'top-1 -rotate-45' : 'top-2.5'}`} />
              </span>
              <span className="sr-only">Menu</span>
            </button>
            <Link href="/shop" className="eyebrow link-line hidden md:inline" aria-current={pathname === '/shop' ? 'page' : undefined}>
              Shop
            </Link>
            <Link href="/story" className="eyebrow link-line hidden md:inline" aria-current={pathname === '/story' ? 'page' : undefined}>
              The Story
            </Link>
          </nav>

          <Link href="/" aria-label="Common Descent — home" className="block">
            <Wordmark decorative className="h-7 md:h-[34px]" />
          </Link>

          <div className="flex items-center justify-end gap-8">
            <Link href="/#list" className="eyebrow link-line hidden md:inline">
              The List
            </Link>
            <button onClick={openBag} className="eyebrow link-line tabular" data-track="header:bag">
              Bag<span className="ml-1.5 opacity-70">({count})</span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 bottom-0 top-24 bg-ivory text-ink transition-[opacity,visibility] duration-500 md:hidden ${
          menu ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <nav className="flex h-full flex-col justify-between px-6 pb-10 pt-8" aria-label="Mobile" onClick={() => setMenuAt(null)}>
          <ul className="space-y-5">
            <li>
              <Link href="/shop" className="display text-5xl">
                Shop all
              </Link>
            </li>
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="display text-3xl text-ink/75">
                  {p.name}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Link href="/story" className="display text-5xl">
                The Story
              </Link>
            </li>
          </ul>
          <div className="flex justify-between">
            <Link href="/#list" className="eyebrow link-under">
              Join the list
            </Link>
            <Link href="/client-care" className="eyebrow link-under">
              Client care
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
