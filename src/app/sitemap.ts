import { launchOnly } from '@/lib/launch'
import type { MetadataRoute } from 'next'
import { getProducts } from '@/lib/catalog'
import { absolute } from '@/lib/discovery'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (launchOnly) return [{ url: absolute('/'), images: [absolute('/social/east-river.jpg')] }]
  const products = await getProducts()
  return [
    { url: absolute('/'), images: [absolute('/editorial/chapter-one.webp')] },
    {
      url: absolute('/story'),
      images: [
        absolute('/editorial/monsoon.webp'),
        absolute('/editorial/cuff.webp'),
        absolute('/editorial/loom.webp'),
        absolute('/editorial/blue.webp'),
      ],
    },
    ...['/shop', '/client-care', '/privacy', '/terms'].map((path) => ({ url: absolute(path) })),
    ...products.map((p) => ({
      url: absolute('/products/' + p.slug),
      images: p.images.map((image) => absolute(image.src)),
    })),
  ]
}
