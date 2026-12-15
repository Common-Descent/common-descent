import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { env, serverEnv, isServiceConfigured, isSupabaseConfigured } from '@/lib/env'

/**
 * Anonymous client with no cookie access. Safe inside `'use cache'` scopes,
 * so catalog reads can be part of the prerendered static shell.
 */
export function publicClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  return createClient(env.supabaseUrl, env.supabasePublicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * Service-role client. Bypasses RLS: only used for analytics ingest, waitlist
 * writes and storefront optimisation stats. Server-only.
 */
export function serviceClient(): SupabaseClient | null {
  if (!isServiceConfigured()) return null
  return createClient(env.supabaseUrl, serverEnv.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Cookie-bound client for the admin's authenticated session (RLS applies). */
export async function sessionClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null
  const cookieStore = await cookies()
  return createServerClient(env.supabaseUrl, env.supabasePublicKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  })
}
