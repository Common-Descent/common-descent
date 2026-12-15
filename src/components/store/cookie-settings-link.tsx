'use client'

export const OPEN_CONSENT_EVENT = 'cd:consent-open'

export function CookieSettingsLink() {
  return (
    <button className="link-line text-left" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} data-track-ignore>
      Cookie preferences
    </button>
  )
}
