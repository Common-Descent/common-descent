'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { track } from '@/lib/analytics/tracker'
import { consentMode, getConsent, setConsent } from '@/lib/consent'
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
      className="fixed bottom-4 left-4 right-4 z-40 max-w-sm animate-rise border border-ink/10 bg-paper p-5 shadow-[0_20px_60px_-20px_rgb(22_32_22/0.35)] sm:left-auto"
    >
      <p className="eyebrow">Your preferences</p>
      <p className="mt-3 text-sm leading-relaxed text-ink/80">
        We use first-party cookies to keep your bag, remember your size and tailor what you see here. No third-party
        advertising. {consentMode === 'opt-in' ? 'Nothing is measured until you agree.' : ''}{' '}
        <Link href="/privacy" className="link-under">
          Privacy
        </Link>
      </p>
      <div className="mt-4 flex gap-2">
        <button className="btn btn-ink h-10 flex-1 px-4" onClick={() => choose('granted')} data-track-ignore>
          Accept
        </button>
        <button className="btn btn-outline h-10 flex-1 px-4" onClick={() => choose('denied')} data-track-ignore>
          <span>Decline</span>
        </button>
      </div>
    </div>
  )
}
