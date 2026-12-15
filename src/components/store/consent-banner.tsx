'use client'

import Link from '@/components/store/store-link'
import { useEffect, useState } from 'react'
import { track } from '@/lib/analytics/tracker'
import { getConsent, setConsent } from '@/lib/consent'
import { OPEN_CONSENT_EVENT } from './cookie-settings-link'

export function ConsentBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setShow(getConsent() === 'unset'), 900)
    const reopen = () => setShow(true)
    window.addEventListener(OPEN_CONSENT_EVENT, reopen)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen)
    }
  }, [])

  if (!show) return null

  const choose = (value: 'granted' | 'denied') => {
    setConsent(value)
    if (value === 'granted') track('consent', { label: 'granted' })
    setShow(false)
  }

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 border border-black/15 bg-paper px-5 py-2 lg:inset-x-auto lg:bottom-4 lg:left-1/2 lg:w-max lg:-translate-x-1/2 text-ink"
    >
      <p className="text-xs leading-relaxed">
        Allow cookies for analytics and personalised recommendations?{' '}
        <Link href="/privacy" className="link-under">
          Privacy
        </Link>
      </p>
      <div className="flex gap-6">
        <button className="eyebrow link-under h-9 cursor-pointer" onClick={() => choose('granted')} data-track-ignore>
          Accept
        </button>
        <button className="eyebrow link-under h-9 cursor-pointer" onClick={() => choose('denied')} data-track-ignore>
          <span>Decline</span>
        </button>
      </div>
    </div>
  )
}
