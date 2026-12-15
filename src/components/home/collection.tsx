import Link from 'next/link'
import { Exposure } from '@/components/store/exposure'
import { ProductCard } from '@/components/store/product-card'
import { Reveal } from '@/components/store/reveal'
import type { Product } from '@/lib/product'

export type CollectionItem = { product: Product; note?: string }

/**
 * Chapter One, as an asymmetric editorial pair. The first position is the
 * `home_feature` slot the storefront optimises.
 */
export function Collection({ items, personalized = false }: { items: CollectionItem[]; personalized?: boolean }) {
  return (
    <section id="chapter-one" className="mx-auto max-w-[1600px] px-5 pb-28 md:px-10 md:pb-40">
      <div className="flex items-end justify-between gap-6 border-b border-ink/15 pb-6">
        <div>
          <p className="eyebrow text-taupe">Chapter One</p>
          <h2 className="display mt-3 text-6xl md:text-8xl">Two pieces</h2>
        </div>
        <Link href="/shop" className="eyebrow link-line mb-2 shrink-0">
          View the chapter
        </Link>
      </div>
      <div className="mt-12 grid gap-16 md:grid-cols-12 md:gap-10">
        {items.map(({ product, note }, i) => {
          const card = <ProductCard product={product} note={note} priority={i === 0} sizes={i === 0 ? '(min-width: 768px) 56vw, 100vw' : '(min-width: 768px) 40vw, 100vw'} />
          const slot = i === 0 ? 'home_feature' : 'home_secondary'
          return (
            <div key={product.slug} className={i === 0 ? 'md:col-span-7' : 'md:col-span-5 md:mt-48'}>
              <Reveal delay={i * 120}>
                {personalized ? (
                  <Exposure slot={slot} variant={`product:${product.slug}`} product={product.slug}>
                    {card}
                  </Exposure>
                ) : (
                  card
                )}
              </Reveal>
            </div>
          )
        })}
      </div>
    </section>
  )
}
