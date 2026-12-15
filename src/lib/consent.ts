import { deleteCookie, readCookie, writeCookie } from '@/lib/browser'

export const CONSENT_COOKIE = 'cd_consent'
export const INTERNAL_COOKIE = 'cd_internal'

export type ConsentState = 'granted' | 'denied' | 'unset'

const listeners = new Set<() => void>()

export function getConsent(): ConsentState {
  const v = readCookie(CONSENT_COOKIE)
  return v === 'granted' || v === 'denied' ? v : 'unset'
}

/** Global Privacy Control is honoured as an opt-out. */
function gpc() {
  return (
    typeof navigator !== 'undefined' &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  )
}

/** Whether analytics + personalization may run right now. */
export function trackingAllowed(): boolean {
  if (typeof window === 'undefined') return false
  if (gpc()) return false
  if (readCookie(INTERNAL_COOKIE) === '1') return false
  const c = getConsent()
  return c === 'granted'
}

export function setConsent(value: 'granted' | 'denied') {
  writeCookie(CONSENT_COOKIE, value, 365)
  if (value === 'denied') {
    // Forget the optional identifiers and the interest profile; the bag stays.
    deleteCookie('cd_p')
    deleteCookie('cd_vid')
    try {
      for (const key of ['cd_profile', 'cd_vid', 'cd_session']) localStorage.removeItem(key)
    } catch {}
  }
  listeners.forEach((l) => l())
}

export function subscribeConsent(fn: () => void): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
