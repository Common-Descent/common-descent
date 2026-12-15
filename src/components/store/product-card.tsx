import { QuickShop } from '@/components/store/quick-shop'
import { looks } from '@/content/looks'
import Image from 'next/image'
import { FabricDetail } from './fabric-detail'
import Link from '@/components/store/store-link'
import { statusLabel, type Product } from '@/lib/product'

export function ProductCard({
  product,
  note,
  priority = false,
  pending = false,
}: {
  product: Product
  note?: string
  priority?: boolean
  pending?: boolean
}) {
  const look = product.customGallery ? undefined : looks[product.slug]
  const front = product.images[look ? 0 : 1]
  const detail = product.images[6]
  return (
    <article className="relative">
      <div className="relative aspect-[4/5] md:aspect-[6/7] overflow-hidden bg-neutral-100">
        <Link
          href={`/products/${product.slug}`}
          className="group absolute inset-0"
          data-track={`card:${product.slug}`}
          data-track-product={product.slug}
        >
          <Image
            src={look?.image ?? product.images[0].src}
            loading={priority ? 'eager' : 'lazy'}
            alt={look?.alt ?? product.images[0].alt}
            fill
            sizes="(min-width: 640px) 46vw, 92vw"
            className="object-cover"
          />
          {front && (
            <Image
              src={front.src}
              alt=""
              fill
              sizes="(min-width: 640px) 46vw, 92vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          )}
        </Link>
        {!pending && detail && <FabricDetail name={product.name} image={detail} />}
      </div>
      <Link
        href={`/products/${product.slug}`}
        className="group block"
        data-track={`card:${product.slug}`}
        data-track-product={product.slug}
      >
        <div className="mt-4 flex justify-between gap-4 text-sm">
          <h3 className="font-medium">{product.name}</h3>
          <span className="eyebrow shrink-0 text-[#894810]">{statusLabel(product)}</span>
        </div>
        <p className="mt-1 text-[13px] text-neutral-600">
          {product.colorway}
          {note && ` · ${note}`}
        </p>
      </Link>
      {/* The streamed shell can be replaced before hydration. Keep navigation native until the final card mounts. */}
      {pending ? (
        <Link
          href={`/products/${product.slug}`}
          className="mt-3 flex min-h-[49px] items-center border-t border-black/15 pt-1 text-sm underline underline-offset-4"
        >
          View details
        </Link>
      ) : (
        <QuickShop slug={product.slug} />
      )}
    </article>
  )
}
