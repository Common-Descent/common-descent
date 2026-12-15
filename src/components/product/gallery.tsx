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

  const thumbs = useRef<HTMLDivElement>(null)
  const multiple = images.length > 1
  const move = (index: number) => {
    const el = scroller.current
    if (el)
      el.scrollTo({
        left: el.clientWidth * ((index + images.length) % images.length),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
  }
  useEffect(() => {
    viewed(slide, 'scroll')
    const strip = thumbs.current
    const item = strip?.children[slide] as HTMLElement | undefined
    if (strip && item)
      strip.scrollTo({ top: item.offsetTop - (strip.clientHeight - item.clientHeight) / 2, behavior: 'auto' })
  }, [slide, viewed])
  return (
    <>
      <div
        className="lookbook"
        role="region"
        aria-label={name + ' gallery'}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            move(slide + (e.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        {multiple && (
          <div className="look-rail no-scrollbar" ref={thumbs}>
            {images.map((img, i) => (
              <button
                key={img.src}
                className="relative"
                aria-label={'Show ' + img.label}
                aria-current={i === slide}
                onClick={() => move(i)}
              >
                <Image fill sizes="70px" src={img.src} alt="" className="object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="look-frame">
          <div
            ref={scroller}
            className="no-scrollbar flex h-full snap-mandatory snap-x overflow-x-auto overscroll-x-contain"
            onScroll={(e) => {
              const el = e.currentTarget
              if (el.clientWidth)
                setSlide(Math.min(images.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))))
            }}
          >
            {images.map((img, i) => (
              <button
                key={img.src}
                tabIndex={slide === i ? 0 : -1}
                className="group relative h-full w-full shrink-0 snap-center cursor-zoom-in overflow-hidden"
                aria-label={'Enlarge ' + img.label}
                onClick={() => {
                  setLightbox(i)
                  viewed(i, 'zoom')
                }}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  unoptimized={img.src.startsWith('/editorial/')}
                  sizes="(min-width: 900px) 50vw, 100vw"
                  fetchPriority={i === 0 ? 'high' : undefined}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  quality={90}
                  className={
                    'transition-transform duration-1000 pointer-fine:group-hover:scale-[1.025] ' +
                    (img.label === 'On body' ? 'object-cover' : 'object-contain')
                  }
                />
              </button>
            ))}
          </div>
          <button
            aria-label="Open fullscreen"
            className="look-expand"
            onClick={() => {
              setLightbox(slide)
              viewed(slide, 'zoom')
            }}
          >
            <svg width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 20 20" aria-hidden>
              <path d="M2 7V2h5m6 0h5v5M2 13v5h5m6 0h5v-5" />
            </svg>
          </button>
          {multiple && (
            <div className="look-controls">
              <button aria-label="Previous view" onClick={() => move(slide - 1)}>
                ←
              </button>
              <span aria-live="polite" className="text-xs tabular-nums">
                {(slide + 1).toString().padStart(2, '0')} / {images.length.toString().padStart(2, '0')}
              </span>
              <button aria-label="Next view" onClick={() => move(slide + 1)}>
                →
              </button>
            </div>
          )}
        </div>
      </div>
      {lightbox !== null && (
        <Lightbox
          images={images}
          index={lightbox}
          onIndex={(i) => {
            setLightbox(i)
            viewed(i, 'zoom')
          }}
          onClose={() => {
            move(lightbox)
            setLightbox(null)
          }}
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
  const viewer = useRef<HTMLDialogElement>(null)
  const touch = useRef<number | null>(null)
  const go = useCallback(
    (d: number) => onIndex((index + d + images.length) % images.length),
    [index, images.length, onIndex],
  )

  useEffect(() => {
    const dialog = viewer.current!
    const previous = document.documentElement.style.overflow
    dialog.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.documentElement.style.overflow = previous
    }
  }, [])
  useEffect(() => {
    viewer.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
  }, [index])
  const img = images[index]
  return (
    <dialog
      ref={viewer}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          go(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[60] h-dvh w-screen max-h-none max-w-none flex-col bg-ink text-ivory open:flex"
    >
      <div className="flex h-16 items-center justify-between px-5 md:px-8">
        <p className="eyebrow tabular text-ivory/70">
          {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')} — {img.label}
        </p>
        <button onClick={onClose} className="eyebrow link-line">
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
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes="100vw"
          quality={90}
          className="object-contain transition-opacity duration-300 animate-fade p-4 md:p-10"
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute inset-y-0 left-0 hidden w-1/4 cursor-w-resize md:block"
              data-track-ignore
            />
            <button
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute inset-y-0 right-0 hidden w-1/4 cursor-e-resize md:block"
              data-track-ignore
            />
          </>
        )}
      </div>
      <div className="no-scrollbar flex justify-center-safe gap-2 overflow-x-auto px-5 pb-6 pt-2">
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
    </dialog>
  )
}
