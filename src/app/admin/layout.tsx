import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s · Admin · Common Descent', default: 'Admin · Common Descent' },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return <div className="admin min-h-dvh bg-[var(--viz-plane)] text-[var(--viz-ink)]">{children}</div>
}
