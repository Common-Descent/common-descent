import Image from 'next/image'
import { pageMeta, absolute, organization } from '@/lib/discovery'
import { JsonLd } from '@/components/store/json-ld'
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

export const metadata = pageMeta(
  '/shop',
  'Men’s Streetwear & Contemporary Menswear',
  'Explore Chapter One by Common Descent. Compare relaxed fits, fabrics and sizing across heavyweight rugby shirts and patchwork denim overshirts.',
)

export default async function ShopPage() {
  const products = await getProducts()
  return (
    <div className="bg-paper pt-24 md:pt-[104px]">
      <JsonLd
        data={{
          '@type': 'CollectionPage',
          name: 'Chapter One',
          url: absolute('/shop'),
          publisher: organization,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: products.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.name,
              url: absolute('/products/' + p.slug),
            })),
          },
        }}
      />
      <div className="relative aspect-[4/5] w-full sm:aspect-[2.4]">
        <picture className="absolute inset-0">
          <source media="(max-width: 639px)" srcSet="/editorial/chapter-one-mobile.webp" />
          <Image
            src="/editorial/chapter-one.webp"
            alt="Chapter One in Madras and indigo"
            fill
            unoptimized
            fetchPriority="high"
            loading="eager"
            className="object-cover object-top"
          />
        </picture>
      </div>
      <section className="mx-auto max-w-[1600px] px-5 py-10 md:px-10 md:py-16">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-taupe">Men’s streetwear · {products.length} pieces</p>
            <h1 className="display mt-4 text-[clamp(3.5rem,9vw,8.5rem)]">Chapter One</h1>
          </div>
          <p className="self-end text-[15px] leading-relaxed text-ink/70 md:col-span-4 md:col-start-9">
            Our first collection brings Madras checks and indigo patchwork to familiar cuts. Choose a piece and we’ll
            email you when it drops.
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
            <p className="eyebrow text-gold">The drop list</p>
            <p className="display mt-3 text-4xl md:text-5xl">Coming soon.</p>
            <p className="mt-3 max-w-md text-sm text-ivory/65">
              Get the release date for Chapter One and future collections.
            </p>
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
  return (
    <Grid
      personalized
      items={ranked.map((r, i) => ({ product: r.product, note: i === 0 ? rankNote(r.reason) : undefined }))}
    />
  )
}

function Grid({ items, personalized }: { items: { product: Product; note?: string }[]; personalized?: boolean }) {
  return (
    <div className="grid gap-x-10 gap-y-20 md:grid-cols-2">
      {items.map(({ product, note }, i) => (
        <Reveal key={product.slug} delay={i * 100}>
          {personalized ? (
            <Exposure slot="shop_grid" variant={`product:${product.slug}`} product={product.slug}>
              <ProductCard pending={!personalized} product={product} note={note} priority={i < 2} />
            </Exposure>
          ) : (
            <ProductCard pending={!personalized} product={product} note={note} priority={i < 2} />
          )}
        </Reveal>
      ))}
    </div>
  )
}
