import { cookies } from 'next/headers'
import Link from 'next/link'
import { Suspense } from 'react'
import { Wordmark } from '@/components/brand/marks'
import { ActiveNavLinks, NavLinks } from '@/components/admin/nav'
import { getAdmin } from '@/lib/admin/auth'
import { INTERNAL_COOKIE } from '@/lib/consent'
import { setExcludeSelf, signOut } from '../actions'

export default function ConsoleLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="md:flex">
      <aside className="grain z-20 bg-ink text-white md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0">
        <div className="relative z-[2] flex h-full flex-col gap-4 px-3 py-4 md:px-4 md:py-6">
          <div className="flex items-center justify-between px-2 md:block">
            <Link href="/admin" aria-label="Admin overview">
              <Wordmark decorative className="w-32 text-ivory" />
            </Link>
            <p className="eyebrow !text-[9px] text-gold md:mt-2">Admin</p>
          </div>
          <nav aria-label="Admin" className="md:mt-4">
            <Suspense fallback={<NavLinks />}>
              <ActiveNavLinks />
            </Suspense>
          </nav>
          <div className="space-y-3 border-t border-white/10 px-2 pt-4 md:mt-auto">
            <Link href="/" className="block text-[12px] text-white/60 hover:text-white" target="_blank">
              View storefront ↗
            </Link>
            <Suspense fallback={<div className="h-16" />}>
              <Account />
            </Suspense>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        {/* Each page calls requireAdmin(), which verifies the session and the
            admin role, and redirects to /admin/login (setup steps live there).
            loading.tsx streams a skeleton while it runs. */}
        <div className="mx-auto max-w-[1400px]">{children}</div>
      </main>
    </div>
  )
}

async function Account() {
  const admin = await getAdmin()
  if (admin.state !== 'admin') return null
  const excluded = (await cookies()).get(INTERNAL_COOKIE)?.value === '1'
  return (
    <div className="space-y-3 text-[12px]">
      <p className="truncate text-white/80" title={admin.email ?? undefined}>
        {admin.email}
      </p>
      <form action={setExcludeSelf}>
        <input type="hidden" name="exclude" value={excluded ? '0' : '1'} />
        <button className="flex w-full items-center justify-between gap-2 text-left text-white/60 hover:text-white">
          <span>Exclude my visits</span>
          <span
            aria-hidden
            className={`relative inline-block h-4 w-7 rounded-full transition-colors ${excluded ? 'bg-[#5aa478]' : 'bg-white/20'}`}
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${excluded ? 'left-3.5' : 'left-0.5'}`}
            />
          </span>
          <span className="sr-only">{excluded ? 'On' : 'Off'}</span>
        </button>
      </form>
      <form action={signOut}>
        <button className="text-white/60 hover:text-white">Sign out</button>
      </form>
    </div>
  )
}
