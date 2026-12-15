'use client'

import { useState } from 'react'
import Link from 'next/link'

export function LeaveList() {
  const [state, setState] = useState('idle')
  async function leave() {
    const [id, token] = location.hash.slice(1).split('.')
    setState('sending')
    try {
      const res = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, token }),
      })
      setState(res.ok ? 'done' : res.status === 400 ? 'invalid' : 'error')
    } catch {
      setState('error')
    }
  }
  return (
    <div className="mt-6 space-y-6" role="status">
      {state === 'done' ? (
        <p>You’re unsubscribed from these notices.</p>
      ) : (
        <>
          <p>Stop the notices linked to this email. Other subscriptions stay unchanged.</p>
          <button onClick={leave} disabled={state === 'sending'} className="btn btn-ink">
            Unsubscribe
          </button>
          {state === 'invalid' && <p>Open the full link from your email to unsubscribe.</p>}
          {state === 'error' && <p>We couldn’t update your preferences. Please try again.</p>}
        </>
      )}
      <Link className="link-under block" href="/">
        Common Descent
      </Link>
    </div>
  )
}
