import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Emblem } from '@/components/brand/marks'
import { Exposure } from '@/components/store/exposure'
import { ProductCard } from '@/components/store/product-card'
import { Reveal } from '@/components/store/reveal'
import { WaitlistForm } from '@/components/store/waitlist-form'
import { getProducts } from '@/lib/catalog'
import { personalize } from '@/lib/personalization/engine'
import { rankNote } from '@/lib/personalization/notes'
import type { Product } from '@/lib/product'

export const metadata: Metadata = {
  title: 'Shop Chapter One',
  description: 'The Madras Night Rugby and the Indigo Repair Overshirt — Chapter One from Common Descent.',
}

export default async function ShopPage() {
  const products = await getProducts()
  return (
    <div className="pt-24 md:pt-[104px]">
      <section className="mx-auto max-w-[1600px] px-5 pb-12 pt-14 md:px-10 md:pt-20">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-taupe">Shop · {products.length} pieces</p>
            <h1 className="display mt-4 text-[clamp(3.5rem,9vw,8.5rem)]">Chapter One</h1>
          </div>
          <p className="self-end text-[15px] leading-relaxed text-ink/70 md:col-span-4 md:col-start-9">
            A first chapter in two pieces: a heavy navy rugby crossed with raw-edged Madras, and an indigo overshirt patched
            and mended on purpose. Each is cut relaxed and measured after finishing.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 pb-28 md:px-10">
        <Suspense fallback={<Grid items={products.map((product) => ({ product }))} />}>
          <PersonalizedGrid />
        </Suspense>

        <Reveal className="mt-20 grid items-center gap-10 bg-ink px-8 py-16 text-ivory md:grid-cols-12 md:px-16">
          <div className="md:col-span-2">
            <Emblem decorative className="w-28 text-ivory/90" />
          </div>
          <div className="md:col-span-5">
            <p className="eyebrow text-gold">Chapter Two</p>
            <p className="display mt-3 text-4xl md:text-5xl">More is being made.</p>
            <p className="mt-3 max-w-md text-sm text-ivory/65">Be first to see what comes next — and tell us what you would like us to make.</p>
          </div>
          <div className="md:col-span-5">
            <WaitlistForm source="shop" tone="dark" cta="Join the list" />
          </div>
        </Reveal>
      </section>
    </div>
  )
}

async function PersonalizedGrid() {
  const ranked = await personalize(await getProducts(), 'shop_grid')
  return <Grid personalized items={ranked.map((r, i) => ({ product: r.product, note: i === 0 ? rankNote(r.reason) : undefined }))} />
}

function Grid({ items, personalized }: { items: { product: Product; note?: string }[]; personalized?: boolean }) {
  return (
    <div className="grid gap-x-10 gap-y-20 md:grid-cols-2">
      {items.map(({ product, note }, i) => (
        <Reveal key={product.slug} delay={i * 100}>
          {personalized ? (
            <Exposure slot="shop_grid" variant={`product:${product.slug}`} product={product.slug}>
              <ProductCard product={product} note={note} priority={i < 2} />
            </Exposure>
          ) : (
            <ProductCard product={product} note={note} priority={i < 2} />
          )}
        </Reveal>
      ))}
    </div>
  )
}
