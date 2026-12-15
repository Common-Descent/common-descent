import 'server-only'
import {io} from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { sessionClient } from '@/lib/supabase/clients'

export type AdminState =
  | { state: 'unconfigured' }
  | { state: 'signed-out' }
  | { state: 'not-admin'; email: string | null }
  | { state: 'admin'; id: string; email: string | null }

/** The current admin session, verified against Supabase Auth and `public.admins`. */
export const getAdmin = cache(async (): Promise<AdminState> => {
  // Always read the request first, so admin pages are never prerendered — even in a
  // build made before Supabase keys exist, which would otherwise bake in a redirect.
  await io()
  await cookies()
  const supabase = await sessionClient()
  if (!supabase) return { state: 'unconfigured' }
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) return { state: 'signed-out' }
  const email = typeof claims.email === 'string' ? claims.email : null
  const { data: isAdmin, error } = await supabase.rpc('is_admin')
  if (error || isAdmin !== true) return { state: 'not-admin', email }
  return { state: 'admin', id: claims.sub, email }
})

/** Gate for admin pages and handlers. Returns the session client on success. */
export async function requireAdmin() {
  const admin = await getAdmin()
  if (admin.state === 'unconfigured') redirect('/admin/login')
  if (admin.state === 'signed-out') redirect('/admin/login')
  if (admin.state === 'not-admin') redirect('/admin/login?error=not_admin')
  const supabase = (await sessionClient())!
  return { admin, supabase }
}
