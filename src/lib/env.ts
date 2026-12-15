/**
 * Central environment access. Every integration degrades gracefully when its
 * keys are missing, so the storefront runs locally before Supabase/Stripe
 * are configured.
 */
export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  // Supports both the new publishable key and the legacy anon key.
  supabasePublicKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  analyticsTimezone: process.env.ANALYTICS_TIMEZONE ?? 'UTC',
  /** Public client-care address, shown on /client-care and /privacy when set. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  consentMode: (process.env.NEXT_PUBLIC_CONSENT_MODE ?? 'opt-out') as 'opt-in' | 'opt-out',
}

/** Server-only secrets. Never import into client components. */
export const serverEnv = {
  // Supports both the new secret key and the legacy service_role key.
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? '',
}

export const isSupabaseConfigured = () => Boolean(env.supabaseUrl && env.supabasePublicKey)
export const isServiceConfigured = () => Boolean(env.supabaseUrl && serverEnv.supabaseSecretKey)
export const isStripeConfigured = () => Boolean(serverEnv.stripeSecretKey)
