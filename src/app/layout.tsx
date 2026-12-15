import type { Metadata, Viewport } from 'next'
import { env } from '@/lib/env'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: 'Common Descent',
}

export const viewport: Viewport = {
  themeColor: '#0c3027',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
