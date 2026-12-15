import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import { BuyBox } from '@/components/product/buy-box'
import { Gallery } from '@/components/product/gallery'
import { Exposure } from '@/components/store/exposure'
import { ProductCard } from '@/components/store/product-card'
import { Reveal } from '@/components/store/reveal'
import { PRODUCTS } from '@/content/products'
import { getProduct, getProducts } from '@/lib/catalog'
import { env } from '@/lib/env'
import { personalize } from '@/lib/personalization/engine'
import { badgeLabel, formatPrice, type Product } from '@/lib/product'

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return {}
  return {
    title: `${product.name} — ${product.colorway}`,
    description: product.summary,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} — Common Descent`,
      description: product.tagline,
      images: [{ url: product.images[0].src, width: product.images[0].width, height: product.images[0].height }],
    },
  }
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
      <section className="pt-24 md:pt-[104px]">
        <div className="mx-auto max-w-[1600px] md:grid md:grid-cols-12 md:gap-10 md:px-10 md:pt-6">
          <div className="md:col-span-7 xl:col-span-8">
            <Gallery slug={product.slug} name={product.name} images={product.images} />
          </div>
          <div className="px-5 pb-16 pt-8 md:col-span-5 md:px-0 md:pt-0 xl:col-span-4">
            <div className="md:sticky md:top-[128px]">
              <BuyBox product={product} />
            </div>
          </div>
        </div>
      </section>

      <Details product={product} />
      <Story product={product} />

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
      <div className="mx-auto max-w-[1600px] md:grid md:grid-cols-12 md:gap-10 md:px-10 md:pt-6">
        <div className="md:col-span-7 xl:col-span-8">
          <div className="grid gap-2 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`aspect-[496/358] animate-pulse bg-bone/70 ${i > 0 ? 'hidden md:block' : ''}`} />
            ))}
          </div>
        </div>
        <div className="space-y-5 px-5 pb-16 pt-8 md:col-span-5 md:px-0 md:pt-0 xl:col-span-4">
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
            <p className="eyebrow text-taupe">Chapter One</p>
            <h2 className="display mt-3 text-5xl md:text-6xl">Complete the chapter</h2>
          </div>
          <Link href="/shop" className="eyebrow link-under mb-2 hidden shrink-0 sm:inline-block" data-track="pairs:shop">
            Shop all
          </Link>
        </div>
        {shown.length === 1 ? (
          wrap(shown[0], <PairFeature product={shown[0]} />)
        ) : (
          <div className="mt-12 grid gap-12 md:grid-cols-2">{shown.map((p) => wrap(p, <ProductCard product={p} />))}</div>
        )}
      </div>
    </section>
  )
}

/** One companion piece: a wide editorial pairing rather than a lone half-width card. */
function PairFeature({ product }: { product: Product }) {
  const [front, back] = product.images
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group mt-12 grid items-center gap-8 md:grid-cols-12 md:gap-10"
      data-track={`pair:${product.slug}`}
      data-track-product={product.slug}
    >
      <div className="relative aspect-[500/357] overflow-hidden bg-stone/50 md:col-span-7">
        <Image
          src={front.src}
          alt={front.alt}
          fill
          sizes="(min-width: 768px) 56vw, 100vw"
          className="object-cover transition-opacity duration-700 group-hover:opacity-0"
        />
        {back && (
          <Image
            src={back.src}
            alt=""
            fill
            sizes="(min-width: 768px) 56vw, 100vw"
            className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
        )}
        <span className={`eyebrow absolute left-4 top-4 px-2.5 py-1.5 !text-[9.5px] ${product.status === 'live' ? 'bg-ivory text-ink' : 'bg-ink text-ivory'}`}>{badgeLabel(product)}</span>
      </div>
      <div className="md:col-span-4 md:col-start-9">
        <p className="eyebrow text-taupe">{product.styleCode}</p>
        <h3 className="display mt-3 text-5xl">{product.name}</h3>
        <p className="mt-2 text-sm text-taupe">{product.colorway}</p>
        <p className="mt-6 max-w-md leading-relaxed text-ink/75">{product.tagline}</p>
        <p className="mt-6 text-sm">
          {product.status === 'live' ? formatPrice(product.priceCents, product.currency) : product.launchLabel ?? 'Coming soon'}
        </p>
        <span className="btn btn-outline mt-8">
          <span>{product.status === 'live' ? 'Discover the piece' : 'Join the waitlist'}</span>
        </span>
      </div>
    </Link>
  )
}

function Details({ product }: { product: Product }) {
  return (
    <section className="grain bg-ink text-ivory">
      <div className="relative z-[2] mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
        <div className="grid gap-6 md:grid-cols-12">
          <p className="eyebrow pt-3 text-gold md:col-span-3">The details</p>
          <h2 className="display text-[clamp(2.5rem,5vw,4.75rem)] md:col-span-9">{product.tagline}</h2>
        </div>
        <div className="mt-20 grid gap-16 md:grid-cols-3 md:gap-10">
          {product.features.map((f, i) => {
            const img = product.images[f.image]
            return (
              <Reveal key={f.title} delay={i * 120}>
                <div className="relative overflow-hidden" style={{ aspectRatio: `${img.width} / ${img.height}` }}>
                  <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 30vw, 100vw" quality={90} className="object-cover" />
                </div>
                <p className="eyebrow mt-6 text-ivory/55">{f.eyebrow}</p>
                <h3 className="display mt-3 text-4xl">{f.title}</h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">{f.body}</p>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Story({ product }: { product: Product }) {
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <p className="eyebrow text-taupe">The piece</p>
          <ul className="mt-8 space-y-3">
            {product.palette.map((c) => (
              <li key={c.hex} className="flex items-center gap-3 text-sm">
                <span className="h-6 w-6 rounded-full ring-1 ring-ink/10" style={{ background: c.hex }} />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-8 md:col-span-8 md:col-start-5">
          {product.story.map((para, i) => (
            <Reveal key={i} delay={i * 100}>
              <p className={i === 0 ? 'display text-[clamp(1.9rem,3vw,2.9rem)] !leading-[1.12]' : 'max-w-2xl text-lg leading-relaxed text-ink/75'}>{para}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProductJsonLd({ product }: { product: Product }) {
  const availability =
    product.status === 'live'
      ? 'https://schema.org/InStock'
      : product.status === 'waitlist'
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/OutOfStock'
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.summary,
    sku: product.styleCode,
    color: product.colorway,
    category: product.category,
    brand: { '@type': 'Brand', name: 'Common Descent' },
    image: product.images.slice(0, 4).map((i) => new URL(i.src, env.siteUrl).toString()),
    material: product.materials[0]?.value,
    offers: {
      '@type': 'Offer',
      url: new URL(`/products/${product.slug}`, env.siteUrl).toString(),
      priceCurrency: product.currency.toUpperCase(),
      price: (product.priceCents / 100).toFixed(2),
      availability,
    },
  }
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with `<` escaped is safe to inline
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
