import type { Metadata } from 'next'
import { env } from './env'

export const brand = 'Common Descent'
export const house = 'South Asian Fashion House'
export const identity =
  'Common Descent is a South Asian fashion house rooted in Indian-American culture. We design clothing for women and men inspired by Indian textile traditions.'
export const absolute = (path: string) => new URL(path, env.siteUrl).href
export const organization = {
  '@type': 'Organization',
  '@id': absolute('/#brand'),
  name: brand,
  url: absolute('/'),
  description: identity,
  logo: absolute('/social/logo.png'),
  ...(env.contactEmail && { email: env.contactEmail }),
}

export function pageMeta(path: string, headline: string, description: string, art = 'chapter-one'): Metadata {
  const title = path === '/' ? `${brand} | ${headline}` : `${headline} | ${brand}`
  const url = absolute(path)
  const image = art.startsWith('/')
    ? { url: absolute(art), alt: title }
    : { url: absolute(`/social/${art}.jpg`), width: 1200, height: 630, alt: title }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url, siteName: brand, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  }
}
