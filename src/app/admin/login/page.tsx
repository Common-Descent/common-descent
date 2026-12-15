import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { Emblem, Wordmark } from '@/components/brand/marks'
import { getAdmin } from '@/lib/admin/auth'
import { isSupabaseConfigured } from '@/lib/env'
import { SetupNotice } from '../(console)/setup-notice'
import { LoginForm, LoginFormShell } from './login-form'

export const metadata: Metadata = { title: 'Sign in' }

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="grain relative hidden flex-col justify-between bg-ink p-10 text-ivory md:flex">
        <Wordmark decorative className="relative z-[2] w-40 text-ivory" />
        <Emblem decorative className="relative z-[2] mx-auto w-[min(70%,360px)] text-ivory/80" />
        <p className="eyebrow relative z-[2] !text-[10px] text-ivory/50">House console</p>
      </div>
      <div className="flex items-center justify-center px-5 py-16">
        {isSupabaseConfigured() ? (
          <div className="w-full max-w-sm">
            <Wordmark decorative className="mb-10 w-36 text-ink md:hidden" />
            <h1 className="serif text-[34px] leading-none text-ink">Sign in</h1>
            <p className="mt-2 text-sm text-[var(--viz-ink-2)]">Visitors, product views, the waitlist and orders.</p>
            <Suspense fallback={<LoginFormShell />}>
              <LoginForm />
              <AlreadySignedIn />
            </Suspense>
          </div>
        ) : (
          <SetupNotice />
        )}
      </div>
    </div>
  )
}

async function AlreadySignedIn() {
  const admin = await getAdmin()
  if (admin.state === 'admin') redirect('/admin')
  return null
}
