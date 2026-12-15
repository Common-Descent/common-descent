import Link from '@/components/store/store-link'
import { DocPage } from '@/components/store/doc-page'
import { env } from '@/lib/env'
import { pageMeta } from '@/lib/discovery'

export const metadata = pageMeta(
  '/terms',
  'Terms & conditions',
  'These terms cover the Common Descent collection preview and email alerts.',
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
      title="Terms & conditions"
      updated="15 December 2026"
      intro={<>These terms cover the Common Descent collection preview and email alerts. Write to {contact}.</>}
      sections={[
        {
          id: 'preview',
          title: 'Collection preview',
          body: (
            <>
              <p>
                Common Descent runs this site to introduce our label and upcoming pieces. We do not accept orders,
                deposits or payments here. A preview, alert or size selection creates no purchase contract and sets
                aside no stock.
              </p>
            </>
          ),
        },
        {
          id: 'pieces',
          title: 'Product information',
          body: (
            <>
              <p>
                Campaign imagery includes AI-generated illustrations. Colours can vary by screen. Measurements and
                materials are sample specifications and may change before production. We may correct errors, revise a
                release date or withdraw a preview.
              </p>
            </>
          ),
        },
        {
          id: 'alerts',
          title: 'Drop alerts',
          body: (
            <>
              <p>
                Use an email address you control. Choose a piece to receive its release notice or join the full list for
                future releases. Joining is free. Delivery timing and availability are not guaranteed. You can opt out
                using the email link or by contacting us. See our <Link href="/privacy">privacy policy</Link>.
              </p>
            </>
          ),
        },
        {
          id: 'content',
          title: 'Images & use',
          body: (
            <>
              <p>
                Common Descent and its licensors retain rights to their respective names, artwork, photographs and copy.
                You may share public links and use the supplied sharing tools for personal posts. Please ask before
                commercial reuse. This does not limit rights provided by law.
              </p>
            </>
          ),
        },
        {
          id: 'conduct',
          title: 'Using the site',
          body: (
            <>
              <p>
                Please do not submit other people’s details, send spam, bypass access controls or interfere with the
                service. We may restrict abusive use. Linked services have their own terms.
              </p>
            </>
          ),
        },
        {
          id: 'changes',
          title: 'Changes & your rights',
          body: (
            <>
              <p>
                We will date revisions here. If we open sales, we will publish separate ordering, delivery and return
                conditions before taking payments. Your mandatory consumer rights remain intact. For corrections,
                complaints or permissions, contact {contact}.
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
