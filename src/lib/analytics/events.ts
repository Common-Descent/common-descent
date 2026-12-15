/** Event vocabulary shared by the browser tracker and the /api/track validator. */
export const EVENT_TYPES = [
  'click',
  'exposure',
  'image_view',
  'size_select',
  'size_guide_open',
  'size_advisor',
  'accordion_open',
  'add_to_cart',
  'remove_from_cart',
  'cart_open',
  'checkout_start',
  'checkout_unavailable',
  'purchase',
  'waitlist_join',
  'newsletter_join',
  'consent',
] as const

export type EventType = (typeof EVENT_TYPES)[number]

export const EVENT_LABELS: Record<string, string> = {
  page_view: 'Page view',
  click: 'Click',
  exposure: 'Personalised impression',
  image_view: 'Image viewed',
  size_select: 'Size selected',
  size_guide_open: 'Size guide opened',
  size_advisor: 'Size advisor used',
  accordion_open: 'Detail opened',
  add_to_cart: 'Added to bag',
  remove_from_cart: 'Removed from bag',
  cart_open: 'Bag opened',
  checkout_start: 'Checkout started',
  checkout_unavailable: 'Checkout unavailable',
  purchase: 'Purchase',
  waitlist_join: 'Joined waitlist',
  newsletter_join: 'Joined list',
  consent: 'Consent choice',
}
