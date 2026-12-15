import { DocPage } from '@/components/store/doc-page'
import { env } from '@/lib/env'
import { pageMeta } from '@/lib/discovery'
import { CookieSettingsLink } from '@/components/store/cookie-settings-link'

export const metadata = pageMeta(
  '/privacy',
  'Privacy & cookies',
  'This notice explains how Common Descent uses your information during our collection preview.',
)
export default function Page() {
  const contact = (
    <a className="link-under" href={'mailto:' + env.contactEmail}>
      {env.contactEmail}
    </a>
  )
  return (
    <DocPage
      eyebrow="Common Descent"
      title="Privacy & cookies"
      updated="15 December 2026"
      intro={
        <>
          This notice explains how Common Descent uses your information during our collection preview. Write to{' '}
          {contact}.
        </>
      }
      sections={[
        {
          id: 'signup',
          title: 'Email & contact',
          body: (
            <>
              <p>
                We use your email, signup time, form source and any piece or size you choose to manage your subscription
                and plan quantities. A piece signup requests one drop notice. The full list covers each release. We may
                send a confirmation and record whether it was sent. We use support messages to answer you. We collect no
                payment details here.
              </p>
            </>
          ),
        },
        {
          id: 'cookies',
          title: 'Cookies & local storage',
          body: (
            <>
              <p>
                We remember your cookie choice for one year. Staff sign-in and internal traffic controls use separate
                cookies. You can browse and join the list with optional cookies off.
              </p>
              <p>
                With your permission, we use a visitor identifier (cookie for one year), a session identifier (30
                minutes of inactivity) and a preference profile (cookie for 180 days) to measure visits and arrange
                recommendations. Local storage copies can persist until cleared. Declining removes these optional
                browser records. Global Privacy Control blocks optional tracking. We do not separately interpret Do Not
                Track.
              </p>
              <p>
                <CookieSettingsLink />
              </p>
            </>
          ),
        },
        {
          id: 'data',
          title: 'Browsing & security',
          body: (
            <>
              <p>
                With consent we measure page visits, time, scroll depth, interactions, size choices, referral and
                campaign details, browser and device attributes and approximate location. We use these to understand
                interest and improve the collection. We do not attach a visitor ID to new email signups.
              </p>
              <p>
                Servers process IP addresses and request information for delivery, security and abuse prevention. Our
                purposes include operating and protecting the service, responding to requests and complying with legal
                duties.
              </p>
            </>
          ),
        },
        {
          id: 'providers',
          title: 'Who receives data',
          body: (
            <>
              <p>
                Authorised team members can access subscriber records and export them for release management. Our
                providers include Supabase for data and authentication, Resend for email delivery when enabled, and
                hosting and email providers. They may process information outside your country. We may disclose
                information when legally required. We do not sell your information or share it for cross-context
                behavioural advertising.
              </p>
            </>
          ),
        },
        {
          id: 'retention',
          title: 'Retention & control',
          body: (
            <>
              <p>
                We use release details until the requested notice goes out or you unsubscribe, and general subscriptions
                until you opt out. We may retain limited opt-out records to respect your choice. We keep correspondence,
                analytics and security records for as long as needed to resolve requests, understand collection
                performance, prevent abuse or meet legal duties.
              </p>
              <p>
                Use the unsubscribe link for the relevant list or email {contact} to stop all notices. Withdrawing
                cookie permission stops future tracking. It does not erase earlier server records.
              </p>
            </>
          ),
        },
        {
          id: 'rights',
          title: 'Your rights',
          body: (
            <>
              <p>
                Depending on where you live, you may request access, correction, deletion, restriction or a portable
                copy, object to processing, withdraw consent or complain to your data protection authority. Write to{' '}
                {contact} from your signup address. We may verify your identity before acting. We do not discriminate
                for exercising privacy rights.
              </p>
            </>
          ),
        },
        {
          id: 'children',
          title: 'Children & updates',
          body: (
            <>
              <p>
                The site is intended for adults. If a child has provided information, contact us so we can investigate
                and remove it. We will post changes here with a new revision date and request consent where required.
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
