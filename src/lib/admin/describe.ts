import { getContent } from '@/content/products'
import { EVENT_LABELS } from '@/lib/analytics/events'
import { duration } from './format'

type Item = {
  type: string
  path: string | null
  product_slug: string | null
  label: string | null
  value?: number | null
  props: Record<string, unknown> | null
}

export const eventLabel = (type: string) => EVENT_LABELS[type] ?? type

export const productName = (slug: string | null | undefined) => (slug ? getContent(slug)?.name ?? slug : null)

/** One human line for an activity item: what happened, with the useful detail. */
export function describe(item: Item): { title: string; detail: string | null } {
  const p = item.props ?? {}
  const product = productName(item.product_slug)
  const str = (k: string) => (p[k] === undefined || p[k] === null ? null : String(p[k]))
  switch (item.type) {
    case 'page_view': {
      const ms = Number(p.active_ms ?? 0)
      const scroll = Number(p.max_scroll ?? 0)
      return {
        title: product ?? (item.path === '/' ? 'Home' : item.path ?? 'Page'),
        detail: [ms ? `${duration(ms)} active` : null, scroll ? `${scroll}% scrolled` : null].filter(Boolean).join(' · ') || null,
      }
    }
    case 'click':
      return { title: item.label ?? 'Click', detail: [product, str('slot') && `slot ${str('slot')}`].filter(Boolean).join(' · ') || null }
    case 'exposure':
      return { title: `Shown ${product ?? str('variant') ?? ''}`.trim(), detail: str('slot') ? `slot ${str('slot')}` : null }
    case 'image_view':
      return { title: `${product ?? 'Product'} — ${str('label') || `image ${Number(p.index ?? 0) + 1}`}`, detail: str('via') }
    case 'size_select':
    case 'remove_from_cart':
      return { title: `${product ?? 'Product'} — ${str('size') ?? ''}`, detail: null }
    case 'add_to_cart':
      return { title: `${product ?? item.label ?? 'Product'} — ${str('size') ?? ''}`, detail: item.value ? `$${item.value}` : null }
    case 'size_advisor':
      return { title: product ?? 'Size advisor', detail: [str('chest_cm') && `${str('chest_cm')} cm chest`, str('result') && `→ ${str('result')}`].filter(Boolean).join(' ') || null }
    case 'waitlist_join':
    case 'newsletter_join':
      return { title: product ?? 'The list', detail: [str('size'), str('source') && `via ${str('source')}`].filter(Boolean).join(' · ') || null }
    case 'checkout_start':
      return { title: 'Checkout', detail: [str('items') && `${str('items')} items`, item.value ? `$${item.value}` : null].filter(Boolean).join(' · ') || null }
    case 'accordion_open':
      return { title: `${product ?? 'Product'} — ${item.label ?? 'detail'}`, detail: null }
    default:
      return { title: product ?? item.label ?? item.path ?? eventLabel(item.type), detail: null }
  }
}
