'use client'

import { useSearchParams } from 'next/navigation'
import { useActionState } from 'react'
import { signIn, type FormState } from '../actions'

const NOTES: Record<string, string> = {
  not_admin: 'That account doesn’t have admin access.',
}

function Fields({ pending, next }: { pending?: boolean; next?: string }) {
  return (
    <>
      <input type="hidden" name="next" value={next ?? ''} />
      <label className="block">
        <span className="admin-label">Email</span>
        <input name="email" type="email" autoComplete="username" required className="admin-input mt-1" />
      </label>
      <label className="block">
        <span className="admin-label">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="admin-input mt-1" />
      </label>
      <button className="admin-btn admin-btn-primary w-full !py-2.5" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </>
  )
}

export function LoginForm() {
  const params = useSearchParams()
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {})
  const note = state.error ?? NOTES[params.get('error') ?? '']
  return (
    <form action={action} className="mt-8 space-y-4">
      {note && (
        <p role="alert" className="rounded-md bg-[#fbeaea] px-3 py-2 text-[13px] text-[var(--viz-bad)]">
          {note}
        </p>
      )}
      <Fields pending={pending} next={params.get('next') ?? ''} />
    </form>
  )
}

export function LoginFormShell() {
  return (
    <form className="mt-8 space-y-4" aria-busy="true">
      <Fields pending />
    </form>
  )
}
