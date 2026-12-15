import type { ConciergeNote } from '@/components/store/concierge-card'
import type { Concierge, Ranked } from './engine'

export function conciergeNote(c: NonNullable<Concierge>): ConciergeNote {
  const { product } = c
  const image = { src: product.images[0].src, alt: product.images[0].alt }
  switch (c.kind) {
    case 'now-live':
      return {
        kind: c.kind,
        slug: product.slug,
        image,
        eyebrow: 'From your list',
        title: `The ${product.name} is here`,
        body: 'Choose a size and save it in your bag before orders open.',
        cta: 'View piece',
      }
    case 'bag':
      return {
        kind: c.kind,
        slug: product.slug,
        image,
        eyebrow: 'Your bag',
        title: c.count > 1 ? `${product.name} + ${c.count - 1} more` : product.name,
        body: 'Saved on this device, ready when you are.',
        cta: 'View bag',
      }
    case 'waitlisted':
      return {
        kind: c.kind,
        slug: product.slug,
        image,
        eyebrow: 'On your list',
        title: product.name,
        body: 'You will hear from us once, before it is released.',
        cta: 'Revisit the piece',
      }
    case 'resume':
      return {
        kind: c.kind,
        slug: product.slug,
        image,
        eyebrow: 'Welcome back',
        title: product.name,
        body: c.size ? `We remembered your size — ${c.size}.` : 'Pick up where you left off.',
        cta: 'Continue',
      }
  }
}

export function rankNote(reason: Ranked['reason']): string | undefined {
  if (reason === 'waitlisted') return 'From your list'
  if (reason === 'affinity') return 'Picked for you'
  return undefined
}
