'use client'

import Link, { useLinkStatus } from 'next/link'
import type { ComponentProps } from 'react'

function Pending() {
  const { pending } = useLinkStatus()
  return pending ? <span hidden data-link-pending aria-hidden="true" /> : null
}

/** Follow the router's actual pending state, including cancelled navigations. */
export default function StoreLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <Pending />
    </Link>
  )
}
