import { env } from '@/lib/env'
import Link from '@/components/store/store-link'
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
    <footer className="grain bg-ink text-ivory border-t-2 border-gold">
      <div className="relative z-[2] mx-auto max-w-[1600px] px-5 pb-10 pt-20 md:px-10">
        <div className="grid gap-16 md:grid-cols-12 [main:has(#list)+footer_&]:md:grid-cols-8">
          <div className="md:col-span-4">
            <Link href="/" aria-label="Common Descent home" className="inline-block">
              <Lockup decorative className="w-14 text-gold md:w-16" />
            </Link>
            <p className="serif mt-4 max-w-xs text-lg italic text-ivory/75">Cloth with a lineage.</p>
            <a className="mt-4 inline-block text-sm link-under" href={`mailto:${env.contactEmail}`}>
              {env.contactEmail}
            </a>
          </div>
          <nav className="grid grid-cols-2 gap-10 md:col-span-4" aria-label="Footer">
            <div>
              <p className="eyebrow text-gold">Collection</p>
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
              <p className="eyebrow text-gold">House</p>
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
                  <Link href="/terms">Terms &amp; conditions</Link>
                </li>
                <li>
                  <Link href="/client-care#shipping">Shipping &amp; returns</Link>
                </li>
                <li>
                  <CookieSettingsLink />
                </li>
              </ul>
            </div>
          </nav>
          <div className="md:col-span-4 [main:has(#list)+footer_&]:hidden">
            <p className="eyebrow text-gold">The list</p>
            <p className="mt-5 text-sm text-ivory/75">Get each new release date by email.</p>
            <div className="mt-5">
              <WaitlistForm source="footer" tone="dark" cta="Join" />
            </div>
          </div>
        </div>
        <div className="mt-20 flex flex-col justify-between gap-4 border-t border-ivory/15 pt-6 text-xs text-gold sm:flex-row">
          <p>
            © <Year /> Common Descent
          </p>
          <p className="eyebrow !text-[10px]">Chapter One</p>
        </div>
      </div>
    </footer>
  )
}
