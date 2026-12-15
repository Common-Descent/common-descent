'use client'

import Image from 'next/image'
import Link from '@/components/store/store-link'
import { useRef, useState } from 'react'

type Slide = { image: string; alt: string; title: string; href: string; action: string }

export function Campaign({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0)
  const start = useRef<number | null>(null)
  const current = slides[index] ?? slides[0]
  const step = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length)

  return (
    <section
      aria-label="Chapter One campaign"
      aria-roledescription="carousel"
      className="relative isolate aspect-[4/5] touch-pan-y touch-pinch-zoom overflow-hidden bg-neutral-900 text-white sm:aspect-[3/2] lg:aspect-[2.1]"
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') step(-1)
        if (event.key === 'ArrowRight') step(1)
      }}
      onTouchStart={(event) => {
        start.current = event.touches.length === 1 ? event.touches[0].clientX : null
      }}
      onTouchEnd={(event) => {
        if (start.current === null) return
        const dx = event.changedTouches[0].clientX - start.current
        if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1)
        start.current = null
      }}
    >
      <Link
        href={current.href}
        data-track={index ? 'hero:look' : 'hero:shop'}
        className="absolute inset-0 focus-visible:-outline-offset-4"
      >
        {slides.map((slide, i) => (
          <picture key={slide.image} className="absolute inset-0">
            {i === 0 && <source media="(max-width: 639px)" srcSet="/editorial/chapter-one-mobile.webp" />}
            <Image
              src={slide.image}
              alt={i === index ? slide.alt : ''}
              fill
              unoptimized
              fetchPriority={i === 0 ? 'high' : 'low'}
              loading="eager"
              className={`object-cover object-top transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}
            />
          </picture>
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/0 to-transparent" />
        <div className="absolute bottom-7 left-5 md:bottom-[7%] md:left-[4%]" aria-live="polite">
          <p className="mb-3 text-[10px] font-medium tracking-[.22em] uppercase md:text-[11px]">
            {index === 0 ? 'Tamil Nadu, India · Coming soon' : 'Chapter One · Coming soon'}
          </p>
          <h1
            className={`font-serif leading-none tracking-[-.045em] ${index === 0 ? 'text-[clamp(2.75rem,5.5vw,7rem)]' : 'text-[clamp(1.6rem,4.6vw,6rem)]'}`}
          >
            {current.title}
          </h1>
          <span className="mt-5 inline-block border-b border-gold pb-1 text-[11px] font-medium tracking-[.12em] uppercase">
            {current.action}
          </span>
        </div>
      </Link>
      {slides.length > 1 && (
        <div className="absolute right-2 bottom-4 flex items-center md:right-[3%] md:bottom-[6%]">
          <span aria-hidden="true" className="mr-5 hidden items-center gap-3 text-xs tabular-nums sm:flex">
            {String(index + 1).padStart(2, '0')}
            <span className="h-px w-16 bg-white/40">
              <span
                className="block h-full origin-left bg-white transition-transform duration-500"
                style={{ transform: `scaleX(${(index + 1) / slides.length})` }}
              />
            </span>
            {String(slides.length).padStart(2, '0')}
          </span>
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              aria-label={direction === 1 ? 'Next look' : 'Previous look'}
              onClick={() => step(direction)}
              className="grid size-11 cursor-pointer place-items-center hover:opacity-65"
            >
              <svg
                aria-hidden="true"
                width="26"
                height="18"
                viewBox="0 0 26 18"
                className={direction === 1 ? '' : 'rotate-180'}
              >
                <path d="M1 9h23M16 1l8 8-8 8" stroke="currentColor" strokeWidth="1.4" fill="none" />
              </svg>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
