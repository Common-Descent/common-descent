'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/visitors', label: 'Visitors' },
  { href: '/admin/activity', label: 'Live activity' },
  { href: '/admin/waitlist', label: 'Waitlist' },
  { href: '/admin/emails', label: 'Emails' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/personalization', label: 'Personalization' },
] as const

export function NavLinks({ active }: { active?: string }) {
  return (
    <ul className="flex gap-1 overflow-x-auto no-scrollbar md:flex-col md:gap-0.5">
      {NAV.map((item) => {
        const on = active !== undefined && (item.href === '/admin' ? active === '/admin' : active.startsWith(item.href))
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={on ? 'page' : undefined}
              className={`block rounded-md px-3 py-2 text-[13px] transition-colors ${
                on ? 'bg-white/10 font-medium text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function ActiveNavLinks() {
  return <NavLinks active={usePathname()} />
}
