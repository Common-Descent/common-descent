import { launchOnly } from '@/lib/launch'
import { Suspense } from 'react'
import { Analytics } from '@/components/providers/analytics'
import { CatalogProvider } from '@/components/providers/catalog'
import { ConsentBanner } from '@/components/store/consent-banner'
import { Footer } from '@/components/store/footer'
import { Header } from '@/components/store/header'
import { getProducts } from '@/lib/catalog'

export default async function StoreLayout({ children }: LayoutProps<'/'>) {
  if (launchOnly) return children
  const products = await getProducts()
  const announcement = { full: 'Chapter One · Coming soon — Get drop alerts', short: 'Coming soon · Get drop alerts' }

  return (
    <CatalogProvider products={products}>
      <Suspense fallback={null}>
        <Analytics />
        <Header announcement={announcement} />
      </Suspense>
      <main id="main">{children}</main>
      <Footer products={products} />

      <ConsentBanner />
    </CatalogProvider>
  )
}
