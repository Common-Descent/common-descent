'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Emblem, Wordmark } from '@/components/brand/marks'
import styles from './launch.module.css'

const cities = (
  [
    { name: 'New York', zone: 'America/New_York' },
    { name: 'Chennai', zone: 'Asia/Kolkata' },
  ] as const
).map((city) => ({
  ...city,
  clock: new Intl.DateTimeFormat('en-US', { timeZone: city.zone, hour: 'numeric', minute: '2-digit' }),
}))

type City = 'New York' | 'Chennai'

function CityClocks({ city, select }: { city: City; select: (city: City) => void }) {
  const [time, setTime] = useState<Date>()
  useEffect(() => {
    const update = () => setTime(new Date())
    update()
    const timer = setInterval(update, 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className={styles.place} role="group" aria-label="Choose a city to change the photograph">
      {cities.map(({ name, clock }) => (
        <button key={name} type="button" aria-pressed={city === name} onClick={() => select(name)}>
          {name}
          <span>{time && clock.format(time)}</span>
        </button>
      ))}
    </div>
  )
}

function Signup({ onJoined }: { onJoined: () => void }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'saved'>('idle')
  const [error, setError] = useState('')
  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'busy') return
    const email = new FormData(event.currentTarget).get('email')
    setState('busy')
    setError('')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'launch' }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setError(data.error || 'Please try again in a moment.')
        setState('idle')
        return
      }
      setState(data.receiptFailed ? 'saved' : 'done')
      onJoined()
    } catch {
      setError('We couldn’t confirm your signup. Please try again.')
      setState('idle')
    }
  }
  if (state === 'done' || state === 'saved')
    return (
      <div role="status" className={styles.joined}>
        <p>You’re on the list.</p>
        {state === 'saved'
          ? 'Your signup is saved, but we couldn’t send a confirmation.'
          : 'We’ll write before Chapter One arrives.'}
      </div>
    )
  return (
    <form onSubmit={join}>
      <p id="invite">Join the list for Chapter One and future drops.</p>
      <div className={styles.field}>
        <input
          aria-label="Email address"
          aria-describedby="invite"
          type="email"
          name="email"
          autoComplete="email"
          autoCapitalize="none"
          placeholder="Email address"
          required
          maxLength={254}
        />
        <button disabled={state === 'busy'}>
          {state === 'busy' ? 'Joining…' : 'Notify me'}{' '}
          <svg
            width="22"
            height="14"
            viewBox="0 0 22 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            aria-hidden
          >
            <path d="M0 7h20M14 1l6 6-6 6" />
          </svg>
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </form>
  )
}

function Notices() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [privacy, setPrivacy] = useState(true)
  useEffect(() => {
    const sync = () => {
      if (['#privacy', '#terms'].includes(location.hash)) {
        setPrivacy(location.hash === '#privacy')
        dialog.current?.showModal()
      } else dialog.current?.close()
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return (
    <>
      <div className={styles.legal}>
        <a href="#privacy">Privacy</a>
        <a href="#terms">Terms</a>
      </div>
      <dialog
        ref={dialog}
        className={styles.notice}
        aria-labelledby="notice-heading"
        onClose={() => {
          if (['#privacy', '#terms'].includes(location.hash))
            history.replaceState(history.state, '', location.pathname + location.search)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <form method="dialog">
            <button aria-label="Close">Close</button>
          </form>
          <h2 id="notice-heading">{privacy ? 'Privacy' : 'Terms'}</h2>
          {privacy ? (
            <>
              <p>
                Common Descent uses your email, signup time and signup source to confirm your subscription and send
                release notices. We record whether the confirmation was sent.
              </p>
              <p>
                Supabase stores the list. Resend delivers mail. Vercel hosts the page and processes request
                information such as IP addresses for delivery and security. This page uses no optional analytics
                cookies. We don’t sell your information.
              </p>
              <p>
                We keep your subscription until you unsubscribe. Use the link in your confirmation to leave the
                list, or contact us for access, corrections or deletion.
              </p>
            </>
          ) : (
            <>
              <p>
                Joining the Common Descent list is free. Use an email you control. You’ll receive a signup
                confirmation and notices about upcoming releases. You can unsubscribe at any time.
              </p>
              <p>
                We aren’t accepting orders or payments. Signing up doesn’t reserve a piece or guarantee access.
                Dates and availability may change.
              </p>
              <p>
                Campaign imagery includes AI-generated art. You may share our public links and story images for
                personal posts. Ask us before commercial reuse.
              </p>
            </>
          )}
          <a href="mailto:cmndescent@gmail.com">cmndescent@gmail.com</a>
        </div>
      </dialog>
    </>
  )
}

function ShareLaunch() {
  const [label, setLabel] = useState('Share')
  async function share() {
    const url = location.origin + '/'
    try {
      if (navigator.share) await navigator.share({ title: 'Common Descent', text: 'Chapter One · New York', url })
      else {
        await navigator.clipboard.writeText(url)
        setLabel('Link copied')
        window.setTimeout(() => setLabel('Share'), 2500)
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setLabel('cmndescent.com')
    }
  }
  return (
    <button onClick={share} className={styles.share} aria-live="polite">
      {label}
      <svg
        aria-hidden
        width="15"
        height="18"
        viewBox="0 0 16 19"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.3"
      >
        <path d="M5 7H1v11h14V7h-4M8 13V1m-4 4 4-4 4 4" />
      </svg>
    </button>
  )
}

export function Launch() {
  const [city, setCity] = useState<City>('New York')
  const [loomReady, setLoomReady] = useState(false)
  const chennai = city === 'Chennai'
  return (
    <main className={styles.scene}>
      <picture className={styles.backdrop}>
        <source
          media="(max-aspect-ratio: 4/5)"
          srcSet="/launch/portrait.webp 1080w, /launch/portrait-lg.webp 1620w"
          sizes="max(100vw, 56.25svh)"
        />
        {/* Art-directed exports are already compressed for each viewport. */}
        <img
          aria-hidden={chennai && loomReady}
          fetchPriority="high"
          src="/launch/river.webp"
          srcSet="/launch/river.webp 1920w, /launch/river-4k.webp 3840w"
          sizes="max(100vw, 178svh)"
          alt="At sunset, a Madras scarf catches the wind across the East River from Manhattan."
        />
      </picture>
      <picture
        className={`${styles.backdrop} ${styles.loom}`}
        data-visible={chennai && loomReady}
      >
        <source media="(max-aspect-ratio: 4/5)" srcSet="/launch/warp.webp" />
        <img
          aria-hidden={!chennai || !loomReady}
          fetchPriority="low"
          ref={(image) => {
            // A cached image can finish before hydration registers onLoad.
            if (image?.complete && image.naturalWidth) setLoomReady(true)
          }}
          src="/launch/loom.webp"
          srcSet="/launch/loom.webp 1920w, /launch/loom-4k.webp 3840w"
          sizes="max(100vw, 178svh)"
          onLoad={() => setLoomReady(true)}
          alt="In Chennai, morning light catches a weaver’s hand guiding a shuttle through Madras checks."
        />
      </picture>
      <header>
        <Emblem decorative className={styles.crest} />
        <CityClocks city={city} select={setCity} />
      </header>
      <section className={styles.content}>
        <h1>
          <Wordmark decorative className={styles.brand} />
          <span className="sr-only">Common Descent</span>
        </h1>
        <Signup onJoined={() => setCity(chennai ? 'New York' : 'Chennai')} />
      </section>
      <footer>
        <Notices />
        <ShareLaunch />
      </footer>
    </main>
  )
}
