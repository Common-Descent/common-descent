import Link from '@/components/store/store-link'
import { DocPage } from '@/components/store/doc-page'
import { env } from '@/lib/env'
import { pageMeta } from '@/lib/discovery'

export const metadata = pageMeta(
  '/client-care',
  'Client care',
  'Questions about fit, the first drop or accessing this site?',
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
      title="Client care"
      updated="15 December 2026"
      intro={<>Questions about fit, the first drop or accessing this site? Write to {contact}.</>}
      sections={[
        {
          id: 'contact',
          title: 'Contact Common Descent',
          body: (
            <>
              <p>
                For product questions, privacy requests or help with this site, email {contact}. Include the piece name
                if relevant. Please keep payment and identity documents out of your message.
              </p>
            </>
          ),
        },
        {
          id: 'drop',
          title: 'Release notices',
          body: (
            <>
              <p>
                Chapter One is coming soon. Choose Notify me on a piece for its release email or{' '}
                <Link href="/#list">join the drop list</Link> for every release. Size preferences help us plan
                quantities. They do not reserve an item.
              </p>
            </>
          ),
        },
        {
          id: 'sizing',
          title: 'Sizing & care',
          body: (
            <>
              <p>
                Lay a similar garment flat, measure across the chest under the arms and compare with the garment
                measurements where shown. Check whether the guide lists flat width or circumference. Sample measurements
                may change. Follow the finished garment’s care label.
              </p>
            </>
          ),
        },
        {
          id: 'shipping',
          title: 'Shipping & returns',
          body: (
            <>
              <p>
                Orders are closed. We have no shipping, exchange, cancellation or refund programme in effect during this
                preview. Before orders open, we will list destinations, costs, duties, delivery estimates, return
                windows and refund procedures here. Statutory rights remain unaffected.
              </p>
            </>
          ),
        },
        {
          id: 'accessibility',
          title: 'Accessibility',
          body: (
            <>
              <p>
                If a photograph, size table or form is difficult to use, write to {contact} with the page and the help
                you need. You can also request a release alert by email.
              </p>
            </>
          ),
        },
        {
          id: 'policies',
          title: 'Policies',
          body: (
            <>
              <p>
                Read the <Link href="/terms">terms and conditions</Link> and <Link href="/privacy">privacy policy</Link>
                .
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
