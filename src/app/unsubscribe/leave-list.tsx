'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

function request(path: string, signal?: AbortSignal) {
  const [id, token] = location.hash.slice(1).split('.')
  return fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, token }),
    signal,
  })
}

type Preference = { title: string; size: string | null; single: boolean }
export function LeaveList() {
  const [state, setState] = useState('loading')
  const [details, setDetails] = useState<Preference>()
  useEffect(() => {
    const ctrl = new AbortController()
    async function load() {
      try {
        const response = await request('preferences', ctrl.signal)
        if (response.status === 404) return setState('done')
        if (response.status === 400) return setState('invalid')
        if (!response.ok) throw new Error()
        setDetails(await response.json())
        setState('idle')
      } catch {
        if (!ctrl.signal.aborted) setState('unavailable')
      }
    }
    void load()
    return () => ctrl.abort()
  }, [])
  async function leave() {
    setState('sending')
    try {
      const res = await request('unsubscribe')
      setState(res.ok ? 'done' : res.status === 400 ? 'invalid' : 'error')
    } catch {
      setState('error')
    }
  }
  return (
    <div className="mt-6 space-y-6" role="status">
      {state === 'loading' ? (
        <p>Checking your alert…</p>
      ) : state === 'done' ? (
        <p>You’re unsubscribed from these notices.</p>
      ) : state === 'invalid' ? (
        <p>Open the full link from your confirmation email.</p>
      ) : (
        <>
          {details ? (
            <div className="border-y border-ink/20 py-6">
              <p className="font-medium">
                {details.title}
                {details.size && ' · Size ' + details.size}
              </p>
              <p className="mt-2 text-sm">
                {details.single ? 'One release notice' : 'An email before each new release'}
              </p>
            </div>
          ) : (
            <p>We couldn’t load your preferences. You can still unsubscribe below.</p>
          )}
          <p className="text-sm">Unsubscribing only stops this alert. Your other subscriptions stay the same.</p>
          <button onClick={leave} disabled={state === 'sending'} className="btn btn-outline">
            <span>{state === 'sending' ? 'Updating…' : 'Unsubscribe'}</span>
          </button>
          {state === 'error' && (
            <p>We couldn’t update your preferences. Try again or email cmndescent@gmail.com.</p>
          )}
        </>
      )}
      <Link className="link-under block py-3 text-sm" href="/">
        Return to Common Descent
      </Link>
    </div>
  )
}
