import type { Metadata } from 'next'
import Image from 'next/image'
import Link from '@/components/store/store-link'
import { notFound } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import { BuyBox } from '@/components/product/buy-box'
import { Gallery } from '@/components/product/gallery'
import { Exposure } from '@/components/store/exposure'
import { ProductCard } from '@/components/store/product-card'
import { Reveal } from '@/components/store/reveal'
import { PRODUCTS } from '@/content/products'
import { getProduct, getProducts } from '@/lib/catalog'
import { pageMeta, absolute, organization } from '@/lib/discovery'
import { looks } from '@/content/looks'
import { JsonLd } from '@/components/store/json-ld'
import { personalize } from '@/lib/personalization/engine'
import { type Product } from '@/lib/product'

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return {}
  return pageMeta(
    '/products/' + slug,
    product.name + ' · ' + (looks[slug]?.type ?? product.category),
    product.summary + ' Coming soon. Join the drop list.',
    product.customGallery ? product.images[0].src : slug,
  )
}

/**
 * The route param is read inside Suspense so every product link shares one
 * prefetched shell (Partial Prefetching). Known slugs are still prerendered in
 * full via generateStaticParams; the skeleton only shows during client
 * navigation, for a moment, while the cached product streams in.
 */
export default function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  )
}

async function ProductView({ params }: { params: PageProps<'/products/[slug]'>['params'] }) {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) notFound()
  const others = (await getProducts()).filter((p) => p.slug !== product.slug)

  return (
    <>
      <ProductJsonLd product={product} />
      <section className="bg-paper pt-24 md:pt-[104px]">
        <div className="product-layout">
          <div className="product-visuals">
            <Gallery
              slug={product.slug}
              name={product.name}
              images={
                product.customGallery
                  ? product.images
                  : [
                      { src: looks[slug].image, alt: looks[slug].alt, label: 'On body', width: 1254, height: 625 },
                      ...product.images,
                    ]
              }
            />
          </div>
          <div className="product-info">
            <div className="mx-auto max-w-lg">
              <BuyBox product={product} />
            </div>
          </div>
        </div>
      </section>

      {(product.story.length > 0 || looks[slug]) && <Story product={product} />}
      {others.length > 0 && (
        <Suspense fallback={<Pairs products={others} />}>
          <PersonalizedPairs current={product.slug} />
        </Suspense>
      )}
    </>
  )
}

function ProductSkeleton() {
  return (
    <section className="pt-24 md:pt-[104px]" aria-busy="true" aria-label="Loading product">
      <div className="product-layout">
        <div className="product-visuals">
          <div className="lookbook animate-pulse bg-bone/70" />
        </div>
        <div className="product-info space-y-5">
          <div className="h-3 w-32 bg-bone" />
          <div className="h-12 w-4/5 bg-bone" />
          <div className="h-4 w-24 bg-bone" />
          <div className="h-16 w-full bg-bone/70" />
          <div className="grid grid-cols-6 gap-2 pt-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-11 bg-bone/70" />
            ))}
          </div>
          <div className="h-12 w-full bg-ink/15" />
        </div>
      </div>
    </section>
  )
}

async function PersonalizedPairs({ current }: { current: string }) {
  const products = await getProducts()
  const ranked = await personalize(
    products.filter((p) => p.slug !== current),
    'pdp_pairs',
  )
  return <Pairs products={ranked.map((r) => r.product)} personalized />
}

function Pairs({ products, personalized }: { products: Product[]; personalized?: boolean }) {
  const shown = products.slice(0, 2)
  const wrap = (p: Product, node: ReactNode) =>
    personalized ? (
      <Exposure key={p.slug} slot="pdp_pairs" variant={`product:${p.slug}`} product={p.slug}>
        {node}
      </Exposure>
    ) : (
      <div key={p.slug}>{node}</div>
    )
  return (
    <section className="border-t border-ink/10 bg-paper">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
        <div className="flex items-end justify-between border-b border-ink/15 pb-6">
          <div>
            <h2 className="display mt-3 text-4xl md:text-5xl">More from Chapter One</h2>
          </div>
          <Link
            href="/shop"
            className="eyebrow link-under mb-2 hidden shrink-0 sm:inline-block"
            data-track="pairs:shop"
          >
            View all
          </Link>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {shown.map((p) => wrap(p, <ProductCard pending={!personalized} product={p} />))}
          {shown.length === 1 && (
            <Link href="/story" className="relative group aspect-[4/5] md:aspect-[6/7] overflow-hidden">
              <Image
                fill
                sizes="(min-width: 768px) 45vw,100vw"
                src="/editorial/chapter-one-mobile.webp"
                alt="Chapter One on the veranda"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-black/65 to-transparent flex flex-col justify-end text-paper p-8">
                <span className="display text-4xl md:text-5xl">The story of the cloth</span>
                <span className="link-under mt-4 text-sm">Read the story →</span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

function Story({ product }: { product: Product }) {
  const style = looks[product.slug]?.styling
  const textile = looks[product.slug]?.textile
  const image = textile ?? product.images.at(-1)!
  return (
    <section className="cloth-story">
      <Reveal className="relative min-h-72 md:min-h-[34rem]">
        <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 50vw,100vw" className="object-cover" />
      </Reveal>
      <Reveal className="cloth-notes">
        <p className="eyebrow text-[#86501c]">Design notes</p>
        <h2 className="display mt-6 mb-5 text-[clamp(1.85rem,2.6vw,3rem)]">
          {product.tagline === product.summary ? product.name : product.tagline}
        </h2>
        {product.story.map((s, i) => (
          <p key={i} className="mt-3 leading-relaxed text-ink/80">
            {s}
          </p>
        ))}
        {!!product.palette.length && (
          <ul className="flex flex-wrap gap-x-5 gap-y-2 my-7">
            {product.palette.map((c) => (
              <li className="flex items-center gap-2 text-xs" key={c.hex}>
                <span className="size-3 rounded-full ring-1 ring-ink/10" style={{ background: c.hex }} />
                {c.name}
              </li>
            ))}
          </ul>
        )}
        {style && (
          <div className="border-t border-ink/15 pt-5 mt-5">
            <h3 className="font-medium text-sm">Styling</h3>
            <p className="mt-2 leading-relaxed text-sm text-ink/80">{style}</p>
          </div>
        )}
        <Link className="link-under mt-7 inline-block text-sm" href={textile?.href ?? '/story'}>
          Explore the textiles →
        </Link>
      </Reveal>
    </section>
  )
}
function ProductJsonLd({ product }: { product: Product }) {
  const url = absolute('/products/' + product.slug)
  // Publish offers only when checkout can accept orders and prices are final.
  return (
    <JsonLd
      data={{
        '@graph': [
          {
            '@type': 'Product',
            '@id': url + '#product',
            url,
            name: product.name,
            description: product.summary,
            sku: product.styleCode,
            color: product.colorway,
            category: looks[product.slug]?.type ?? product.category,
            brand: organization,
            image: product.images.map((i) => absolute(i.src)),
            material: product.materials[0]?.value,
            size: product.sizes,
            additionalProperty: [
              {
                '@type': 'PropertyValue',
                name: 'Release',
                value: product.launchLabel ?? (product.status === 'sold_out' ? 'Sold out' : 'First release'),
              },
            ],
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Shop', item: absolute('/shop') },
              { '@type': 'ListItem', position: 2, name: product.name, item: url },
            ],
          },
        ],
      }}
    />
  )
}
