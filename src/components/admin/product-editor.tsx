'use client'

import { useActionState } from 'react'
import { updateProduct, type FormState } from '@/app/admin/actions'

export type EditableProduct = {
  slug: string
  status: string
  price_cents: number
  launch_label: string | null
  featured: boolean
  sort_order: number
}

export function ProductEditor({ product }: { product: EditableProduct }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProduct, {})
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="slug" value={product.slug} />
      <label className="block">
        <span className="admin-label">Status</span>
        <select name="status" defaultValue={product.status} className="admin-input mt-1">
          <option value="live">Live — can be added to bag</option>
          <option value="waitlist">Waitlist — not launched yet</option>
          <option value="sold_out">Sold out — waitlist for restock</option>
          <option value="archived">Archived — hidden from the shop</option>
        </select>
      </label>
      <label className="block">
        <span className="admin-label">Price (USD)</span>
        <input
          name="price"
          inputMode="decimal"
          defaultValue={(product.price_cents / 100).toFixed(product.price_cents % 100 ? 2 : 0)}
          className="admin-input mt-1 tabular-nums"
        />
      </label>
      <label className="block sm:col-span-2">
        <span className="admin-label">Launch note (shown while on the waitlist)</span>
        <input
          name="launch_label"
          defaultValue={product.launch_label ?? ''}
          maxLength={80}
          placeholder="e.g. Arriving spring"
          className="admin-input mt-1"
        />
      </label>
      <label className="block">
        <span className="admin-label">Sort order</span>
        <input name="sort_order" type="number" min={0} max={999} defaultValue={product.sort_order} className="admin-input mt-1" />
      </label>
      <label className="flex items-center gap-2 self-end pb-2 text-[13px]">
        <input name="featured" type="checkbox" defaultChecked={product.featured} className="h-4 w-4 accent-[var(--viz-accent)]" />
        Featured on the home page
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="admin-btn admin-btn-primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
        <p role="status" className={`text-[12px] ${state.error ? 'text-[var(--viz-bad)]' : 'text-[var(--viz-good)]'}`}>
          {state.error ?? state.message}
        </p>
      </div>
    </form>
  )
}
