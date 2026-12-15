import { launchOnly } from '@/lib/launch'
import { requireAdmin } from '@/lib/admin/auth'
import { getProducts } from '@/lib/catalog'
import { dropEmail } from '@/lib/drop-email'
import { absolute } from '@/lib/discovery'
import { Preview } from './preview'

export const metadata = { title: 'Emails' }

export default async function Emails() {
  await requireAdmin()
  const products = await getProducts()
  const options = { launchOnly, origin: absolute('/'), unsubscribe: absolute('/unsubscribe#preview') }
  const messages = [
    { label: 'All releases', ...dropEmail(options) },
    ...products.map(({ name, slug, sizes }) => ({
      label: name,
      ...dropEmail({ ...options, piece: { name, slug, size: sizes.includes('M') ? 'M' : sizes[0] } }),
    })),
    { label: 'Release date', ...dropEmail({ ...options, stage: 'date' }) },
    { label: 'Launch day', ...dropEmail({ ...options, stage: 'release' }) },
  ]
  return <Preview messages={messages} confirmationCount={products.length + 1} />
}
