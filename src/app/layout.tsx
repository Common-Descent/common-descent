import type { Metadata, Viewport } from 'next'
import { Newsreader, Hanken_Grotesk } from 'next/font/google'
import { env } from '@/lib/env'
import './globals.css'

const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

const sans = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: 'Common Descent',
}

export const viewport: Viewport = {
  themeColor: '#0c3027',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html data-scroll-behavior="smooth" lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
