import { launchOnly } from '@/lib/launch'
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { publicClient } from '@/lib/supabase/clients'
import { PRODUCTS } from '@/content/products'

const PRODUCT_SLUGS = new Set(PRODUCTS.map((p) => p.slug))

/**
 * 1. Product URLs: answer unknown slugs with a real 404 before the page starts
 *    streaming (a streamed notFound() would arrive with a 200 status).
 * 2. Admin: refresh the Supabase session cookie and send signed-out visitors to
 *    the login page. This check is optimistic: the admin layout verifies the
 *    session and admin role again, and every admin RPC checks is_admin() in
 *    Postgres.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!pathname.startsWith('/admin') && launchOnly) {
    const target = request.nextUrl.clone()
    target.pathname = '/'
    if (pathname === '/privacy' || pathname === '/terms') target.hash = pathname.slice(1)
    return NextResponse.redirect(target, 307)
  }

  if (pathname.startsWith('/products/')) {
    const slug = decodeURIComponent(pathname.slice('/products/'.length))
    const db = publicClient()
    let visible = PRODUCT_SLUGS.has(slug)
    if (db) {
      const { data, error } = await db
        .from('products')
        .select('slug')
        .eq('slug', slug)
        .eq('status', 'waitlist')
        .maybeSingle()
      if (error) return new NextResponse('Catalog unavailable', { status: 503 })
      visible = !!data
    }
    if (!visible) {
      return NextResponse.rewrite(new URL('/products/_missing/_', request.url))
    }
    return NextResponse.next()
  }

  return pathname.startsWith('/admin') ? adminSession(request) : NextResponse.next()
}

async function adminSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  let response = NextResponse.next({ request })
  // Not configured yet: the admin pages explain how to finish setup.
  if (!url || !key) return response

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet, headers) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))
      },
    },
  })

  // Do not run code between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims()
  const signedIn = Boolean(data?.claims?.sub)
  const isLogin = request.nextUrl.pathname === '/admin/login'

  if (!signedIn && !isLogin) {
    const login = new URL('/admin/login', request.url)
    const next = request.nextUrl.pathname + request.nextUrl.search
    if (next !== '/admin') login.searchParams.set('next', next)
    const redirect = NextResponse.redirect(login)
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c))
    return redirect
  }
  return response
}

export const config = {
  matcher: [
    '/shop/:path*',
    '/products',
    '/products/:slug',
    '/story/:path*',
    '/client-care/:path*',
    '/cart/:path*',
    '/checkout/:path*',
    '/privacy',
    '/terms',
    '/admin/:path*',
  ],
}
