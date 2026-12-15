import Link from '@/components/store/store-link'
import { Exposure } from '@/components/store/exposure'
import { ProductCard } from '@/components/store/product-card'
import type { Product } from '@/lib/product'

export type CollectionItem = { product: Product; note?: string }

export function Collection({ items, personalized = false }: { items: CollectionItem[]; personalized?: boolean }) {
  if (!items.length) return null
  return (
    <section id="chapter-one" className="mx-auto max-w-[1440px] scroll-mt-24 pt-8 pb-24 md:pt-12 md:pb-36">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="font-serif text-3xl tracking-tight md:text-[40px]">The Collection</h2>
        <Link href="/shop" className="eyebrow link-under">
          View all
        </Link>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
        {items.map(({ product, note }, i) => {
          const card = <ProductCard pending={!personalized} product={product} note={note} />
          return personalized ? (
            <Exposure
              key={product.slug}
              slot={i === 0 ? 'home_feature' : 'home_secondary'}
              variant={`product:${product.slug}`}
              product={product.slug}
            >
              {card}
            </Exposure>
          ) : (
            <div key={product.slug}>{card}</div>
          )
        })}
      </div>
    </section>
  )
}
