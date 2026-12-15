'use client'

import { useSyncExternalStore } from 'react'
import { readCookie, safeLocal, saveLocal, writeCookie } from '@/lib/browser'
import { subscribeConsent, trackingAllowed } from '@/lib/consent'
import { apply, decodeProfile, emptyProfile, encodeProfile, PROFILE_COOKIE, type Profile, type Signal } from './profile'

const KEY = 'cd_profile'
let profile: Profile | null = null
const listeners = new Set<() => void>()
const SERVER_SNAPSHOT = emptyProfile()
if (typeof window !== 'undefined')
  subscribeConsent(() => {
    profile = null
    listeners.forEach((l) => l())
  })

function load(): Profile {
  if (!trackingAllowed()) return SERVER_SNAPSHOT
  if (profile) return profile
  if (typeof window === 'undefined') return SERVER_SNAPSHOT
  const local = safeLocal<Profile | null>(KEY, null)
  profile = local && local.v ? local : decodeProfile(readCookie(PROFILE_COOKIE))
  return profile
}

function persist(next: Profile) {
  profile = next
  if (trackingAllowed()) {
    saveLocal(KEY, next)
    writeCookie(PROFILE_COOKIE, encodeProfile(next), 180)
  }
  listeners.forEach((l) => l())
}

export function getProfile(): Profile {
  return load()
}

export function recordSignal(signal: Signal) {
  if (!trackingAllowed()) return
  persist(apply(load(), signal, Math.floor(Date.now() / 1000)))
}

/** Mirror the bag's product slugs into the profile (functional, so always allowed in memory). */
export function setProfileCart(slugs: string[]) {
  const current = load()
  const unique = [...new Set(slugs)]
  if (unique.join() === current.c.join()) return
  persist({ ...current, c: unique })
}

export function setFirstTouch(source: string) {
  const current = load()
  if (current.src) return
  persist({ ...current, src: source.slice(0, 40) })
}

export function useProfile(): Profile {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => {
        listeners.delete(cb)
      }
    },
    load,
    () => SERVER_SNAPSHOT,
  )
}
