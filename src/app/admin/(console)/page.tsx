import type { Metadata } from 'next'
import { OverviewView } from '@/components/admin/overview-view'
import { ErrorNote, PageHeader, RangePicker } from '@/components/admin/ui'
import { requireAdmin } from '@/lib/admin/auth'
import { getOverview } from '@/lib/admin/data'
import { num } from '@/lib/admin/format'
import { resolveRange } from '@/lib/admin/range'

export const metadata: Metadata = { title: 'Overview' }

export default async function OverviewPage({ searchParams }: PageProps<'/admin'>) {
  const sp = await searchParams
  const range = await resolveRange(sp.range)
  const { supabase } = await requireAdmin()
  const res = await getOverview(supabase, range)

  const header = (
    <PageHeader title="Overview" description={`Storefront activity over the last ${range.label}. Bots and your own visits are excluded.`}>
      {res.data && (
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[12px]">
          <span className="relative flex h-2 w-2">
            {res.data.live > 0 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--viz-accent)] opacity-60" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${res.data.live > 0 ? 'bg-[var(--viz-accent)]' : 'bg-ink/25'}`} />
          </span>
          <strong className="font-semibold">{num(res.data.live)}</strong> on site now
        </span>
      )}
      <RangePicker value={range.key} path="/admin" />
    </PageHeader>
  )

  if (res.error !== null) {
    return (
      <>
        {header}
        <ErrorNote message={res.error} />
      </>
    )
  }

  return (
    <>
      {header}
      <OverviewView data={res.data} period={range.label} />
    </>
  )
}
