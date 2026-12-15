'use client'

import { useSyncExternalStore } from 'react'
import { safeLocal, saveLocal } from '@/lib/browser'
import { setProfileCart } from '@/lib/personalization/client'

export type CartItem = { slug: string; size: string; qty: number }

const KEY = 'cd_bag'
const MAX_QTY = 5
let items: CartItem[] | null = null
let open = false
const listeners = new Set<() => void>()
const EMPTY: CartItem[] = []

function load(): CartItem[] {
  if (items) return items
  if (typeof window === 'undefined') return EMPTY
  items = safeLocal<CartItem[]>(KEY, []).filter((i) => i && i.slug && i.size && i.qty > 0)
  return items
}

function commit(next: CartItem[]) {
  items = next
  saveLocal(KEY, next)
  setProfileCart(next.map((i) => i.slug))
  listeners.forEach((l) => l())
}

function emit() {
  listeners.forEach((l) => l())
}

export const cart = {
  get: load,
  add(slug: string, size: string, qty = 1) {
    const list = [...load()]
    const existing = list.find((i) => i.slug === slug && i.size === size)
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty)
    else list.push({ slug, size, qty })
    commit(list.map((i) => ({ ...i })))
  },
  changeSize(slug: string, from: string, to: string, max: number) {
    const list = load()
    const line = list.find((i) => i.slug === slug && i.size === from)
    const target = list.find((i) => i.slug === slug && i.size === to)
    if (!line || from === to || line.qty + (target?.qty ?? 0) > Math.min(MAX_QTY, max)) return
    commit(
      list
        .filter((i) => i !== target)
        .map((i) => (i === line ? { ...i, size: to, qty: i.qty + (target?.qty ?? 0) } : i)),
    )
  },
  setQty(slug: string, size: string, qty: number) {
    commit(
      load()
        .map((i) => (i.slug === slug && i.size === size ? { ...i, qty: Math.min(MAX_QTY, Math.max(0, qty)) } : i))
        .filter((i) => i.qty > 0),
    )
  },
  remove(slug: string, size: string) {
    commit(load().filter((i) => !(i.slug === slug && i.size === size)))
  },
  clear() {
    commit([])
  },
  isOpen: () => open,
  setOpen(v: boolean) {
    open = v
    emit()
  },
  subscribe(cb: () => void) {
    listeners.add(cb)
    return () => {
      listeners.delete(cb)
    }
  },
}

export function useCart() {
  return useSyncExternalStore(cart.subscribe, load, () => EMPTY)
}

export function useCartOpen() {
  return useSyncExternalStore(cart.subscribe, cart.isOpen, () => false)
}

export const MAX_ITEM_QTY = MAX_QTY
