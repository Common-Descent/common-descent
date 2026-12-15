'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'

/** Re-renders the current admin page on an interval; keeps the frame while it loads. */
export function AutoRefresh({ seconds = 15 }: { seconds?: number }) {
  const router = useRouter()
  const [on, setOn] = useState(true)
  const [pending, start] = useTransition()

  useEffect(() => {
    if (!on) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') start(() => router.refresh())
    }, seconds * 1000)
    return () => clearInterval(id)
  }, [on, seconds, router])

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        aria-pressed={on}
        className="admin-btn admin-btn-ghost !py-1.5 text-[12px]"
      >
        <span className={`inline-block h-2 w-2 rounded-full ${on ? 'bg-[var(--viz-accent)]' : 'bg-ink/25'} ${pending ? 'animate-pulse' : ''}`} />
        {on ? `Live · every ${seconds}s` : 'Paused'}
      </button>
      <button type="button" onClick={() => start(() => router.refresh())} className="admin-btn admin-btn-ghost !py-1.5 text-[12px]">
        Refresh
      </button>
    </div>
  )
}
