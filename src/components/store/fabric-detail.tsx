'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { ProductImage } from '@/content/products'

export function FabricDetail({ image, name }: { image: ProductImage; name: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {open && (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 640px) 46vw, 92vw"
          className="pointer-events-none object-cover"
        />
      )}
      <button
        type="button"
        aria-label={`Fabric detail for ${name}`}
        aria-pressed={open}
        className="absolute bottom-3 right-3 flex min-h-11 cursor-pointer items-center gap-2 bg-white p-2 pr-3 text-xs hover:underline md:bottom-5 md:right-5"
        onClick={() => setOpen(!open)}
      >
        <Image src={image.src} width={28} height={28} alt="" className="size-7 object-cover" />
        {open ? 'View garment' : 'View fabric'}
      </button>
    </>
  )
}
