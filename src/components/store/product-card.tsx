import Image from 'next/image'
import Link from 'next/link'
import { badgeLabel, formatPrice, statusLabel, type Product } from '@/lib/product'

export function ProductCard({
  product,
  priority,
  note,
  sizes = '(min-width: 768px) 45vw, 100vw',
}: {
  product: Product
  priority?: boolean
  note?: string
  sizes?: string
}) {
  const [front, back] = product.images
  const live = product.status === 'live'
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block"
      data-track={`card:${product.slug}`}
      data-track-product={product.slug}
    >
      <div className="relative aspect-[496/358] overflow-hidden bg-stone/50">
        <Image
          src={front.src}
          alt={front.alt}
          fill
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          sizes={sizes}
          className="object-cover transition-[opacity,transform] duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.02] group-hover:opacity-0"
        />
        {back && (
          <Image
            src={back.src}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-[opacity,transform] duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.02] group-hover:opacity-100"
          />
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          <span className={`eyebrow px-2.5 py-1.5 !text-[9.5px] ${live ? 'bg-ivory text-ink' : 'bg-ink text-ivory'}`}>
            {badgeLabel(product)}
          </span>
          {note && <span className="eyebrow bg-gold/90 px-2.5 py-1.5 !text-[9.5px] text-ink">{note}</span>}
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-taupe">{product.styleCode}</p>
          <h3 className="display mt-2 text-3xl md:text-[2.1rem]">{product.name}</h3>
          <p className="mt-1.5 text-sm text-taupe">{product.colorway}</p>
        </div>
        <div className="pt-6 text-right">
          {live ? (
            <p className="tabular text-sm">{formatPrice(product.priceCents, product.currency)}</p>
          ) : (
            <p className="text-sm text-taupe">{statusLabel(product)}</p>
          )}
          <p className="eyebrow mt-2 inline-block !text-[10px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            {live ? 'Shop' : 'Join waitlist'} →
          </p>
        </div>
      </div>
    </Link>
  )
}
