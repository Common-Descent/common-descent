'use server'

import { SIZES, getContent } from '@/content/products'
import { editorialSchema } from '@/lib/editorial'
import { revalidatePath, refresh, updateTag } from 'next/cache'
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

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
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
  slug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .refine((v) => !['opening', 'newsletter', 'constructor'].includes(v)),
  revision: z.union([z.literal(''), z.iso.datetime({ offset: true })]),
  name: z.string().trim().min(1).max(110),
  style_code: z.string().trim().min(1).max(45),
  colorway: z.string().trim().min(1).max(100),
  status: z.enum(['waitlist', 'archived']),
  price: z.string().regex(/^\d{1,6}(\.\d{1,2})?$/),
  sort_order: z.coerce.number().int().min(0).max(999),
  sizes: z.array(z.enum(SIZES)).min(1, 'Choose at least one size.'),
  inventory: z.partialRecord(
    z.enum(SIZES),
    z
      .string()
      .regex(/^\d{1,7}$/)
      .transform(Number),
  ),
  editorial: editorialSchema,
})
export async function updateProduct(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin()
  const fields = Object.fromEntries(form)
  let images
  try {
    images = JSON.parse(String(fields.images))
  } catch {
    return { error: 'Invalid gallery.' }
  }
  const parsed = ProductUpdate.safeParse({
    ...fields,
    editorial: { ...fields, images },
    sizes: form.getAll('sizes'),
    inventory: Object.fromEntries(SIZES.filter((s) => fields[s]).map((s) => [s, fields[s]])),
  })
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { error: issue.path.join(' · ') + ' — ' + issue.message }
  }
  const { revision, price, ...p } = parsed.data
  if (Object.keys(p.inventory).some((s) => !p.sizes.includes(s as (typeof SIZES)[number])))
    return { error: 'Clear the count for each disabled size.' }
  if (!getContent(p.slug) && p.status === 'waitlist' && !p.editorial.images.length)
    return { error: 'Upload a photo before publishing.' }
  if (p.editorial.images.length) {
    const ids = p.editorial.images.map((i) => i.src.slice(7))
    const { data, error } = await supabase.from('product_media').select('id,width,height').in('id', ids)
    if (error) return { error: error.message }
    if (
      data.length !== ids.length ||
      p.editorial.images.some(
        (i, n) => !data.some((d) => d.id === ids[n] && i.width === d.width && i.height === d.height),
      )
    )
      return { error: 'Check for duplicate or missing images.' }
  }
  const values = {
    ...p,
    price_cents: Math.round(Number(price) * 100),
    featured: fields.featured === 'on',
    launch_label: 'Coming soon',
  }
  const products = supabase.from('products')
  const query = revision
    ? products.update(values).eq('slug', p.slug).eq('updated_at', revision)
    : products.insert(values)
  const { data, error } = await query.select('slug')
  if (error) return { error: error.code === '23505' ? 'That URL or style code is already taken.' : error.message }
  if (!data.length) return { error: 'Another edit was saved. Reload before changing stock.' }
  updateTag('products')
  revalidatePath('/sitemap.xml')
  revalidatePath('/llms.txt')
  revalidatePath('/admin/products')
  return { ok: true, message: p.name + ' saved.' }
}

export async function deleteWaitlistEntry(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = z.uuid().safeParse(formData.get('id'))
  if (!id.success) return
  await supabase.from('waitlist').delete().eq('id', id.data)
  refresh()
}
