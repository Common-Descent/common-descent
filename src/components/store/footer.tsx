import Link from 'next/link'
import { cacheLife } from 'next/cache'
import { Lockup } from '@/components/brand/marks'
import type { Product } from '@/lib/product'
import { CookieSettingsLink } from './cookie-settings-link'
import { WaitlistForm } from './waitlist-form'

async function Year() {
  'use cache'
  cacheLife('days')
  return <>{new Date().getFullYear()}</>
}

export function Footer({ products }: { products: Product[] }) {
  return (
    <footer className="grain bg-ink text-ivory">
      <div className="relative z-[2] mx-auto max-w-[1600px] px-5 pb-10 pt-20 md:px-10">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Lockup className="w-40 text-ivory" />
            <p className="serif mt-8 max-w-xs text-xl italic text-ivory/75">Cloth with a lineage.</p>
          </div>
          <nav className="grid grid-cols-2 gap-10 md:col-span-4" aria-label="Footer">
            <div>
              <p className="eyebrow text-ivory/50">Shop</p>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <Link href="/shop" className="link-line">
                    Chapter One
                  </Link>
                </li>
                {products.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/products/${p.slug}`} className="link-line">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow text-ivory/50">House</p>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <Link href="/story" className="link-line">
                    The Story
                  </Link>
                </li>
                <li>
                  <Link href="/client-care" className="link-line">
                    Client care
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="link-line">
                    Privacy
                  </Link>
                </li>
                <li>
                  <CookieSettingsLink />
                </li>
              </ul>
            </div>
          </nav>
          <div className="md:col-span-4">
            <p className="eyebrow text-ivory/50">The list</p>
            <p className="mt-5 text-sm text-ivory/75">Release dates and first access. Nothing else.</p>
            <div className="mt-5">
              <WaitlistForm source="footer" tone="dark" cta="Join" />
            </div>
          </div>
        </div>
        <div className="mt-20 flex flex-col justify-between gap-4 border-t border-ivory/15 pt-6 text-xs text-ivory/50 sm:flex-row">
          <p>
            © <Year /> Common Descent
          </p>
          <p className="eyebrow !text-[10px]">Chapter One</p>
        </div>
      </div>
    </footer>
  )
}
