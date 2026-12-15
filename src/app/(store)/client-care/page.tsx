import type { Metadata } from 'next'
import Link from 'next/link'
import { DocPage, type DocSection } from '@/components/store/doc-page'
import { WaitlistForm } from '@/components/store/waitlist-form'
import { PRODUCTS } from '@/content/products'
import { env } from '@/lib/env'

export const metadata: Metadata = {
  title: 'Client care',
  description: 'Sizing, garment care, orders, the waitlist and how to reach Common Descent.',
}

/*
 * Shipping and returns terms are deliberately not invented here. Replace the
 * "Orders & delivery" and "Returns" copy with your real policy before taking
 * orders (see README → Before launch).
 */

export default function ClientCarePage() {
  const contact = env.contactEmail

  const sections: DocSection[] = [
    {
      id: 'sizing',
      title: 'Sizing',
      body: (
        <>
          <p>
            Chapter One is cut relaxed, in sizes XS to XXL. Every measurement we publish is taken flat, on the finished
            garment — so what you read is what arrives, within a centimetre.
          </p>
          <p>
            Each product page has a full size guide in centimetres or inches, a how-to-measure diagram and a size
            suggestion from your chest measurement. The surest method: lay a piece you already love flat, measure it the
            same way, and compare.
          </p>
          <ul>
            {PRODUCTS.map((p) => (
              <li key={p.slug}>
                <strong>
                  <Link href={`/products/${p.slug}`}>{p.name}</Link>
                </strong>{' '}
                — {p.fit.label.toLowerCase()}. {p.fit.note}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      id: 'care',
      title: 'Caring for your piece',
      body: (
        <>
          <p>Washed less, worn longer. Spot-clean when you can, air between wears, and wash cold when you must.</p>
          {PRODUCTS.map((p) => (
            <div key={p.slug}>
              <h3>{p.name}</h3>
              <ul className="mt-3">
                {p.care.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
          <h3>Mending</h3>
          <p>
            Repair is part of the design. If a seam lifts or the Madras edge frays further than you&rsquo;d like, a small
            running stitch in a matching thread is all it takes — and it will only add to the piece.
          </p>
        </>
      ),
    },
    {
      id: 'orders',
      title: 'Orders & delivery',
      body: (
        <>
          <p>
            Delivery options, costs and estimated arrival times are shown at checkout, before you pay.
          </p>
          <p>
            Pieces are made in small runs. When a size is sold out it is marked on the product page; join the waitlist and
            we&rsquo;ll write the moment it returns.
          </p>
        </>
      ),
    },
    {
      id: 'returns',
      title: 'Returns & exchanges',
      body: (
        <>
          <p>
            Our full returns and exchange terms will be published here before the first orders ship, and confirmed in
            your order email.
          </p>
          <p>
            Unsure about a size before you buy? {contact ? 'Write to us' : 'Get in touch'} with your usual measurements
            and we&rsquo;ll help you choose.
          </p>
        </>
      ),
    },
    {
      id: 'waitlist',
      title: 'The waitlist',
      body: (
        <>
          <p>
            Some pieces are announced before they are ready. Joining a product&rsquo;s waitlist means one email when it
            becomes available — in your size, if you chose one. There is no payment, no obligation, and you can leave at
            any time.
          </p>
          <p>
            The list for future chapters works the same way: one email before each release, and nothing in between.
          </p>
          <div className="max-w-md pt-4">
            <WaitlistForm source="client-care" cta="Join the list" />
          </div>
        </>
      ),
    },
    {
      id: 'contact',
      title: 'Contact',
      body: contact ? (
        <>
          <p>For sizing, orders or anything else, write to us.</p>
          <p>
            <a href={`mailto:${contact}`} className="btn btn-ink mt-2" data-track="care:email">
              {contact}
            </a>
          </p>
        </>
      ) : (
        <p>
          For sizing, orders or anything else, simply reply to any email from us. You can also read{' '}
          <Link href="/privacy">how we handle your information</Link>.
        </p>
      ),
    },
  ]

  return (
    <DocPage
      eyebrow="Client care"
      title={
        <>
          At your <em className="font-light">service</em>.
        </>
      }
      intro="Everything about fit, care and ordering — and how to reach us when you’d rather ask."
      sections={sections}
    />
  )
}
