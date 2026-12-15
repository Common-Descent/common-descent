import { Analytics } from '@/components/providers/analytics'
import { CatalogProvider } from '@/components/providers/catalog'
import { CartDrawer } from '@/components/store/cart-drawer'
import { ConsentBanner } from '@/components/store/consent-banner'
import { Footer } from '@/components/store/footer'
import { Header } from '@/components/store/header'
import { getProducts } from '@/lib/catalog'

export default async function StoreLayout({ children }: LayoutProps<'/'>) {
  const products = await getProducts()
  const live = products.filter((p) => p.status === 'live')
  const announcement = live.length
    ? { full: `Chapter One — the ${live[0].name} is available now`, short: `${live[0].name} — available now` }
    : { full: 'Chapter One — join the list for first access', short: 'Join the list for first access' }

  return (
    <CatalogProvider products={products}>
      <Analytics />
      <Header announcement={announcement} />
      <main id="main">{children}</main>
      <Footer products={products} />
      <CartDrawer />
      <ConsentBanner />
    </CatalogProvider>
  )
}
