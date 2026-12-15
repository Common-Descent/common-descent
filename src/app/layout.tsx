import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Instrument_Sans } from 'next/font/google'
import { env } from '@/lib/env'
import './globals.css'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const sans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: 'Common Descent — Cloth with a lineage', template: '%s — Common Descent' },
  description:
    'Common Descent makes menswear from shared textile heritage — yarn-dyed Madras, rigid indigo, deliberate repair. Chapter One: the Madras Night Rugby and the Indigo Repair Overshirt.',
  openGraph: {
    type: 'website',
    siteName: 'Common Descent',
    title: 'Common Descent — Cloth with a lineage',
    description: 'Madras and indigo, recut for now. Chapter One.',
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#162016',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
