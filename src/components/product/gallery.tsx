'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { track } from '@/lib/analytics/tracker'
import { recordSignal } from '@/lib/personalization/client'
import type { ProductImage } from '@/content/products'

export function Gallery({ slug, name, images }: { slug: string; name: string; images: ProductImage[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [slide, setSlide] = useState(0)
  const seen = useRef(new Set<string>())
  const scroller = useRef<HTMLDivElement>(null)

  const viewed = useCallback(
    (i: number, via: 'scroll' | 'zoom' | 'swipe') => {
      const key = `${i}:${via === 'zoom' ? 'zoom' : 'view'}`
      if (seen.current.has(key)) return
      seen.current.add(key)
      track('image_view', { product: slug, props: { index: i, label: images[i]?.label ?? '', via } })
      recordSignal({ kind: 'image', slug })
    },
    [slug, images],
  )

  // Desktop: log images as they scroll into view
  useEffect(() => {
    const tiles = document.querySelectorAll<HTMLElement>('[data-gallery-tile]')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting && e.target.getBoundingClientRect().width > 0) viewed(Number((e.target as HTMLElement).dataset.galleryTile), 'scroll')
        }),
      { threshold: 0.6 },
    )
    tiles.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [viewed])

  // Mobile carousel position
  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== slide) {
      setSlide(i)
      viewed(i, 'swipe')
    }
  }

  const open = (i: number) => {
    setLightbox(i)
    viewed(i, 'zoom')
  }

  return (
    <>
      {/* Mobile carousel */}
      <div className="relative md:hidden">
        <div ref={scroller} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <button
              key={img.src}
              onClick={() => open(i)}
              className="relative aspect-[496/358] w-full shrink-0 snap-center bg-stone/40"
              aria-label={`Enlarge image ${i + 1}: ${img.label}`}
              data-track-ignore
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
                // Hidden at md+, where the grid takes over: request a tiny file there.
                sizes="(min-width: 768px) 1px, 100vw"
                quality={90}
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {images.map((img, i) => (
            <span key={img.src} className={`h-[3px] rounded-full bg-ivory transition-all duration-300 ${i === slide ? 'w-5 opacity-100' : 'w-1.5 opacity-60'}`} />
          ))}
        </div>
      </div>

      {/* Desktop grid */}
      <div className="hidden grid-cols-2 gap-1.5 md:grid">
        {images.map((img, i) => (
          <button
            key={img.src}
            data-gallery-tile={i}
            onClick={() => open(i)}
            className="group relative cursor-zoom-in overflow-hidden bg-stone/40"
            style={{ aspectRatio: `${img.width} / ${img.height}` }}
            aria-label={`Enlarge image ${i + 1}: ${img.label}`}
            data-track-ignore
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              loading={i < 4 ? 'eager' : 'lazy'}
              fetchPriority={i < 2 ? 'high' : undefined}
              // Grid is desktop-only; on mobile the carousel above is used.
              sizes="(min-width: 1280px) 30vw, (min-width: 768px) 40vw, 1px"
              quality={90}
              className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.025]"
            />
            <span className="eyebrow absolute bottom-3 left-3 bg-ivory/85 px-2 py-1 !text-[9.5px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              {img.label}
            </span>
          </button>
        ))}
      </div>

      {lightbox !== null && (
        <Lightbox
          images={images}
          index={lightbox}
          onIndex={(i) => {
            setLightbox(i)
            viewed(i, 'zoom')
          }}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  )
}

function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: ProductImage[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)
  const go = useCallback((d: number) => onIndex((index + d + images.length) % images.length), [index, images.length, onIndex])

  useEffect(() => {
    closeRef.current?.focus()
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [go, onClose])

  const img = images[index]
  return (
    <div role="dialog" aria-modal="true" aria-label="Image viewer" className="fixed inset-0 z-[60] flex animate-fade flex-col bg-ink text-ivory">
      <div className="flex h-16 items-center justify-between px-5 md:px-8">
        <p className="eyebrow tabular text-ivory/70">
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')} — {img.label}
        </p>
        <button ref={closeRef} onClick={onClose} className="eyebrow link-line">
          Close
        </button>
      </div>
      <div
        className="relative flex-1"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return
          const dx = e.changedTouches[0].clientX - touch.current
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          touch.current = null
        }}
      >
        <Image key={img.src} src={img.src} alt={img.alt} fill sizes="100vw" quality={90} className="animate-fade object-contain p-4 md:p-10" />
        <button onClick={() => go(-1)} aria-label="Previous image" className="absolute inset-y-0 left-0 hidden w-1/4 cursor-w-resize md:block" data-track-ignore />
        <button onClick={() => go(1)} aria-label="Next image" className="absolute inset-y-0 right-0 hidden w-1/4 cursor-e-resize md:block" data-track-ignore />
      </div>
      <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-5 pb-6 pt-2">
        {images.map((t, i) => (
          <button
            key={t.src}
            onClick={() => onIndex(i)}
            className={`relative h-14 w-20 shrink-0 overflow-hidden transition-opacity ${i === index ? 'opacity-100 ring-1 ring-ivory' : 'opacity-45 hover:opacity-80'}`}
            aria-label={`Show image ${i + 1}: ${t.label}`}
            aria-current={i === index}
            data-track-ignore
          >
            <Image src={t.src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}
