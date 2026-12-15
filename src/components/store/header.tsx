'use client'

import Link from '@/components/store/store-link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Wordmark } from '@/components/brand/marks'
import { useCatalog } from '@/components/providers/catalog'

export function Header({ announcement }: { announcement: { full: string; short: string } }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const signup = pathname.startsWith('/products/') ? '#drop-alert' : '/#list'
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuAt, setMenuAt] = useState<string | null>(null)
  const menu = menuAt === pathname

  const products = useCatalog()

  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : ''
  }, [menu])

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {!home && (
        <div className="h-8 bg-ink text-ivory/85">
          <Link
            href={signup}
            onClick={() => setMenuAt(null)}
            data-track="announcement:list"
            className="eyebrow flex h-8 items-center justify-center whitespace-nowrap px-4 text-center !text-[10px] !tracking-[0.2em] sm:!tracking-[0.24em]"
          >
            <span className="sm:hidden">{announcement.short}</span>
            <span className="hidden sm:inline">{announcement.full}</span>
          </Link>
        </div>
      )}
      <div className={home ? 'bg-paper text-ink' : 'border-b border-ink/10 bg-paper text-ink'}>
        <div
          className={`mx-auto grid grid-cols-[1fr_auto_1fr] items-center ${
            home
              ? 'h-[76px] px-[4vw] md:h-[96px] [&_.eyebrow]:tracking-[0.12em]'
              : 'h-16 max-w-[1600px] px-5 md:h-[72px] md:px-10'
          }`}
        >
          <nav className="flex items-center gap-8" aria-label="Primary">
            <button
              className="eyebrow -ml-3 flex size-11 items-center gap-2 p-3 md:hidden"
              onClick={() => setMenuAt(menu ? null : pathname)}
              aria-expanded={menu}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-2.5 w-5">
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${menu ? 'top-1 rotate-45' : 'top-0'}`}
                />
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${menu ? 'top-1 -rotate-45' : 'top-2.5'}`}
                />
              </span>
              <span className="sr-only">Menu</span>
            </button>
            <Link
              href="/shop"
              className="eyebrow link-line hidden md:inline"
              aria-current={pathname === '/shop' ? 'page' : undefined}
            >
              Collection
            </Link>
            <Link
              href="/story"
              className="eyebrow link-line hidden md:inline"
              aria-current={pathname === '/story' ? 'page' : undefined}
            >
              The Story
            </Link>
          </nav>

          <Link href="/" aria-label="Common Descent — home" className="block">
            <Wordmark decorative className={home ? 'h-6 sm:h-8 md:h-[42px]' : 'h-6 md:h-[34px]'} />
          </Link>

          <div className="flex items-center justify-end gap-8">
            <Link
              href={signup}
              onClick={() => setMenuAt(null)}
              className="eyebrow flex min-h-11 items-center whitespace-nowrap max-sm:!tracking-normal max-sm:!text-[10px]"
            >
              <span className="border-b border-gold py-1">Drop alerts</span>
            </Link>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 bottom-0 overflow-auto ${home ? 'top-[76px] bg-paper' : 'top-24 bg-ivory'} text-ink transition-[opacity,visibility] duration-500 md:hidden ${
          menu ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <nav
          className="flex h-full flex-col justify-between px-6 pb-10 pt-8"
          aria-label="Mobile"
          onClick={() => setMenuAt(null)}
        >
          <ul className="space-y-5">
            <li>
              <Link href="/shop" className="display text-5xl">
                Collection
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
            <Link href={signup} className="eyebrow link-under">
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
