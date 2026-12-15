import type { Metadata } from 'next'
import Link from 'next/link'
import { DocPage, type DocSection } from '@/components/store/doc-page'
import { CookieSettingsLink } from '@/components/store/cookie-settings-link'
import { env } from '@/lib/env'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What Common Descent collects, why, and the choices you have.',
}

/*
 * This page describes what the code in this repository actually does. Have it
 * reviewed for your jurisdiction before launch, and add your legal entity,
 * address and a retention period (see README → Before launch).
 */

const STORAGE: { name: string; kind: string; purpose: string; lasts: string; optional: boolean }[] = [
  { name: 'cd_bag', kind: 'Local storage', purpose: 'Keeps the pieces in your bag.', lasts: 'Until you clear it', optional: false },
  { name: 'cd_consent', kind: 'Cookie', purpose: 'Remembers your cookie choice.', lasts: '1 year', optional: false },
  { name: 'cd_email', kind: 'Local storage', purpose: 'Remembers the email you entered, so you don’t retype it.', lasts: 'Until you clear it', optional: false },
  { name: 'cd_concierge_dismissed', kind: 'Session storage', purpose: 'Remembers that you closed a note.', lasts: 'This tab', optional: false },
  { name: 'cd_vid', kind: 'Cookie + local storage', purpose: 'A random visitor ID for first-party analytics.', lasts: '1 year', optional: true },
  { name: 'cd_session', kind: 'Local storage', purpose: 'Groups page views into a visit.', lasts: '30 minutes of inactivity', optional: true },
  { name: 'cd_profile / cd_p', kind: 'Local storage + cookie', purpose: 'Your interest profile, used to order what you see.', lasts: '180 days; interests fade over weeks', optional: true },
]

export default function PrivacyPage() {
  const contact = env.contactEmail
  const optIn = env.consentMode === 'opt-in'

  const sections: DocSection[] = [
    {
      id: 'summary',
      title: 'In short',
      body: (
        <ul>
          <li>We measure how our own shop is used — first-party only. No advertising networks, no third-party trackers.</li>
          <li>We use what you browse to arrange the shop for you. That profile lives in your browser.</li>
          <li>We never sell your information.</li>
          <li>
            You can switch analytics and personalisation off at any time: <CookieSettingsLink />.
          </li>
        </ul>
      ),
    },
    {
      id: 'collect',
      title: 'What we collect',
      body: (
        <>
          <h3>When you browse</h3>
          <p>
            {optIn
              ? 'Only if you allow analytics, we record'
              : 'Unless you opt out, we record'}{' '}
            the pages you visit, how long a page is actively in view and how far you scroll; interactions such as opening
            an image, choosing a size or adding to your bag; the site that referred you and any campaign tags in the link;
            and your device type, browser and operating system, read from your browser&rsquo;s user agent.
          </p>
          <p>
            Our host tells us your approximate location — country, region and city — from your IP address. We use your IP
            address briefly to protect the site from abuse; we do not store it.
          </p>
          <p>Each visit is tied to a random visitor ID, not to your name. Traffic that looks automated is excluded.</p>
          <h3>When you join a list</h3>
          <p>
            Your email address, the piece and size you chose (if any), and where on the site you joined. If you have browsed
            before, we connect your email to your visitor ID so we know what you were interested in.
          </p>
          <h3>When you order</h3>
          <p>
            When checkout opens, payment will be handled by our payment provider. We will receive your order details and
            contact and delivery information — never your full card number.
          </p>
        </>
      ),
    },
    {
      id: 'use',
      title: 'How we use it',
      body: (
        <ul>
          <li>To run the shop: your bag, your orders and the emails you asked for.</li>
          <li>To understand what works — which pieces are viewed, which sizes are chosen, where people leave.</li>
          <li>
            To personalise the shop: pieces you have spent time with, or added to your bag, may be shown first, and we
            test which arrangements are most useful. This never changes prices.
          </li>
          <li>To protect the site from automated abuse.</li>
        </ul>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies & storage',
      body: (
        <>
          <p>
            We use first-party cookies and browser storage only. The first group is needed for the shop to work; the
            second is used only when analytics and personalisation are allowed.
          </p>
          <div className="-mx-5 overflow-x-auto px-5 pt-2 md:mx-0 md:px-0">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Purpose</th>
                  <th>Lasts</th>
                </tr>
              </thead>
              <tbody>
                {STORAGE.map((row, i) => (
                  <tr key={row.name}>
                    <td>
                      <code>{row.name}</code>
                      {(i === 0 || row.optional !== STORAGE[i - 1].optional) && (
                        <span className="eyebrow mt-1 block !text-[9px] text-taupe">{row.optional ? 'Optional' : 'Essential'}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap">{row.kind}</td>
                    <td>{row.purpose}</td>
                    <td>{row.lasts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: 'choices',
      title: 'Your choices',
      body: (
        <>
          <p>
            {optIn
              ? 'Analytics and personalisation are off until you allow them.'
              : 'Analytics and personalisation are on by default, and you can turn them off.'}{' '}
            Change your mind at any time from <CookieSettingsLink /> in the footer. Declining stops new measurement and
            removes your visitor ID and interest profile from your browser; your bag keeps working.
          </p>
          <p>
            We honour <strong>Global Privacy Control</strong>: if your browser sends it, analytics and personalisation stay
            off unless you turn them on here yourself.
          </p>
          <p>
            Every email we send has a way to leave the list. You can also ask us to see, correct or delete the information
            we hold about you{contact ? (
              <>
                {' '}
                by writing to <a href={`mailto:${contact}`}>{contact}</a>
              </>
            ) : (
              ' by replying to any email from us'
            )}
            .
          </p>
        </>
      ),
    },
    {
      id: 'sharing',
      title: 'Who else is involved',
      body: (
        <>
          <p>We share information only with the services that run the shop for us, and only to do that:</p>
          <ul>
            <li>
              <strong>Vercel</strong> — hosts the website.
            </li>
            <li>
              <strong>Supabase</strong> — stores our product, analytics and list data.
            </li>
            <li>
              <strong>Our payment provider</strong> — processes payments, once checkout opens.
            </li>
          </ul>
          <p>We don&rsquo;t sell or rent personal information, and we don&rsquo;t share it with advertisers.</p>
        </>
      ),
    },
    {
      id: 'contact',
      title: 'Contact',
      body: (
        <p>
          Questions about this policy or your information?{' '}
          {contact ? (
            <>
              Write to <a href={`mailto:${contact}`}>{contact}</a>.
            </>
          ) : (
            'Reply to any email from us.'
          )}{' '}
          For orders and sizing, see <Link href="/client-care">Client care</Link>.
        </p>
      ),
    },
  ]

  return (
    <DocPage
      eyebrow="Privacy"
      title="Your information, plainly."
      intro="What we collect when you visit, why we collect it, and how to switch it off."
      updated="14 December 2026"
      sections={sections}
    />
  )
}
