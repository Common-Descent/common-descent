'use server'

import { refresh, updateTag } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/admin/auth'
import { clientIp } from '@/lib/analytics/ua'
import { INTERNAL_COOKIE } from '@/lib/consent'
import { rateLimit } from '@/lib/rate-limit'
import { sessionClient } from '@/lib/supabase/clients'

export type FormState = { ok?: boolean; error?: string; message?: string }

const YEAR = 365 * 86400

async function markInternal(on: boolean) {
  const store = await cookies()
  if (on) {
    // Readable by the storefront tracker (not httpOnly) so it can skip this browser.
    store.set(INTERNAL_COOKIE, '1', {
      path: '/',
      maxAge: YEAR,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
  } else {
    store.set(INTERNAL_COOKIE, '0', { path: '/', maxAge: YEAR, sameSite: 'lax' })
  }
}

function safeNext(value: FormDataEntryValue | null): string {
  const v = typeof value === 'string' ? value : ''
  return v.startsWith('/admin') && !v.startsWith('//') && !v.startsWith('/admin/login') ? v : '/admin'
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await sessionClient()
  if (!supabase) return { error: 'Supabase is not configured yet. Add the keys to your environment first.' }

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!email || !password) return { error: 'Enter your email and password.' }

  const ip = clientIp(await headers())
  if (!rateLimit(`login:${ip}`, 8, 10 * 60_000) || !rateLimit(`login:${email}`, 8, 10 * 60_000)) {
    return { error: 'Too many attempts. Please wait a few minutes and try again.' }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: 'That email and password don’t match an account.' }

  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (isAdmin !== true) {
    await supabase.auth.signOut()
    return { error: 'This account doesn’t have admin access. Ask an owner to add it to the admins table.' }
  }

  // Admin browsing is excluded from analytics by default.
  await markInternal(true)
  redirect(safeNext(formData.get('next')))
}

export async function signOut() {
  const supabase = await sessionClient()
  await supabase?.auth.signOut()
  redirect('/admin/login')
}

export async function setExcludeSelf(formData: FormData) {
  await requireAdmin()
  await markInternal(formData.get('exclude') === '1')
  refresh()
}

const ProductUpdate = z.object({
  slug: z.string().min(1).max(80),
  status: z.enum(['live', 'waitlist', 'sold_out', 'archived']),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/, 'Enter a price like 185 or 185.00'),
  launch_label: z.string().trim().max(80),
  featured: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
})

export async function updateProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin()
  const parsed = ProductUpdate.safeParse({
    slug: formData.get('slug'),
    status: formData.get('status'),
    price: formData.get('price'),
    launch_label: formData.get('launch_label') ?? '',
    featured: formData.get('featured') === 'on',
    sort_order: formData.get('sort_order') ?? 0,
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the fields and try again.' }

  const p = parsed.data
  const { data, error } = await supabase
    .from('products')
    .update({
      status: p.status,
      price_cents: Math.round(Number(p.price) * 100),
      launch_label: p.launch_label || null,
      featured: p.featured,
      sort_order: p.sort_order,
    })
    .eq('slug', p.slug)
    .select('slug')
  if (error) return { error: error.message }
  if (!data?.length) return { error: 'Product not found in the database. Run supabase/seed.sql first.' }

  updateTag('products')
  return { ok: true, message: 'Saved. The storefront is updated.' }
}

export async function deleteWaitlistEntry(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = z.uuid().safeParse(formData.get('id'))
  if (!id.success) return
  await supabase.from('waitlist').delete().eq('id', id.data)
  refresh()
}
