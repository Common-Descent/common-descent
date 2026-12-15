'use client'

import { useEffect, useState } from 'react'
import { useFormStatus } from 'react-dom'

/** Two-step submit: first click arms it, second click submits. No browser dialog. */
export function ConfirmButton({ label = 'Remove', confirm = 'Confirm' }: { label?: string; confirm?: string }) {
  const [armed, setArmed] = useState(false)
  const { pending } = useFormStatus()

  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(t)
  }, [armed])

  return (
    <button
      type={armed ? 'submit' : 'button'}
      onClick={(e) => {
        if (!armed) {
          e.preventDefault()
          setArmed(true)
        }
      }}
      disabled={pending}
      className={`rounded px-2 py-1 text-[12px] transition-colors ${
        armed ? 'bg-[var(--viz-bad)] text-white' : 'text-[var(--viz-ink-2)] hover:bg-[var(--viz-plane)] hover:text-ink'
      }`}
    >
      {pending ? '…' : armed ? confirm : label}
    </button>
  )
}
