import { launchOnly } from '@/lib/launch'
import { Launch } from '@/components/home/launch'
import { Share } from '@/components/store/share'
import { absolute, brand, identity, organization, pageMeta } from '@/lib/discovery'
import { JsonLd } from '@/components/store/json-ld'
import { looks } from '@/content/looks'
import Image from 'next/image'
import Link from '@/components/store/store-link'
import { Suspense } from 'react'
import { Emblem } from '@/components/brand/marks'
import { Collection } from '@/components/home/collection'
import { Campaign } from '@/components/home/campaign'
import { WaitlistForm } from '@/components/store/waitlist-form'
import type { Product } from '@/lib/product'
import { getProducts } from '@/lib/catalog'
import { personalize } from '@/lib/personalization/engine'
import { rankNote } from '@/lib/personalization/notes'

export const metadata = launchOnly
  ? pageMeta(
      '/',
      'Chapter One · New York',
      'Indian heritage, seen from New York. Join Common Descent for the first word on Chapter One and future drops.',
      'east-river',
    )
  : pageMeta(
      '/',
      'Menswear Rooted in Indian Textiles',
      'Discover Common Descent, a contemporary menswear label reworking Indian textile traditions through streetwear, sportswear and workwear. Explore Chapter One.',
    )

export default async function HomePage() {
  if (launchOnly)
    return (
      <>
        <JsonLd data={organization} />
        <Launch />
      </>
    )
  const products = await getProducts()

  return (
    <div className="bg-paper px-[4vw] pt-[76px] text-ink md:pt-[96px]">
      <JsonLd
        data={{
          '@graph': [
            organization,
            {
              '@type': 'WebSite',
              '@id': absolute('/#website'),
              url: absolute('/'),
              name: brand,
              description: identity,
              publisher: { '@id': organization['@id'] },
            },
          ],
        }}
      />
      <Campaign slides={campaignSlides(products)} />
      <div className="flex items-center justify-between pt-2">
        <Link href="#chapter-one" className="inline-flex min-h-11 items-center text-xs underline underline-offset-4">
          Preview the collection
        </Link>
        <Share title="Chapter One" />
      </div>
      <Suspense fallback={<Collection items={products.map((product) => ({ product }))} />}>
        <PersonalizedCollection />
      </Suspense>
      <div className="mx-auto mb-20 max-w-4xl text-center md:mb-32">
        <p className="eyebrow">Common Descent</p>
        <p className="mt-6 display text-2xl md:text-4xl">Contemporary menswear rooted in Indian textile traditions.</p>
        <p className="mx-auto mt-6 max-w-lg leading-7">
          We bring the checks, colours and repair stitches of Indian cloth to the everyday shapes of sportswear and
          workwear.
        </p>
        <Link className="eyebrow link-under mt-7 inline-block" href="/story">
          About the label
        </Link>
      </div>
      <TextileStory />
      <IndigoStory />
      <ListSignup interests={products.map((p) => ({ slug: p.slug, name: p.name }))} />
    </div>
  )
}

// --- personalised, request-time -------------------------------------------

async function PersonalizedCollection() {
  const ranked = await personalize(await getProducts(), 'home_feature')
  return (
    <Collection
      personalized
      items={ranked.map((r, i) => ({ product: r.product, note: i === 0 ? rankNote(r.reason) : undefined }))}
    />
  )
}

function campaignSlides(products: Product[]) {
  return [
    {
      image: '/editorial/chapter-one.webp',
      alt: 'Two models in Madras checks and indigo patchwork on a sunlit veranda',
      title: 'Chapter One',
      action: 'Get drop alerts',
      href: '#list',
    },
    ...Object.entries(looks).flatMap(([slug, { image, alt }]) => {
      const product = products.find((p) => p.slug === slug)
      if (!product || product.customGallery) return []
      return [
        {
          image,
          alt,
          title: product.name,
          href: `/products/${slug}`,
          action: 'Notify me',
        },
      ]
    }),
  ]
}

function TextileStory() {
  return (
    <section className="mx-auto grid max-w-[1480px] items-center gap-12 md:grid-cols-2 md:gap-[9vw] md:px-[4vw]">
      <div className="relative mb-[8%] mr-[12%]">
        <Image
          src="/editorial/loom.webp"
          alt="A wooden shuttle over rust and indigo threads on a handloom"
          width={1122}
          height={1402}
          sizes="(min-width: 768px) 35vw, 82vw"
          className="w-full"
        />
        <Image
          src="/products/cd-r04/07-detail.jpg"
          alt="Two scales of Madras check meet at the rugby’s raw seam"
          width={495}
          height={286}
          sizes="(min-width: 768px) 20vw, 42vw"
          className="absolute -right-[15%] -bottom-[8%] w-[55%] border-[6px] border-white md:border-[10px]"
        />
      </div>
      <div className="max-w-md">
        <p className="eyebrow">01 &nbsp; / &nbsp; Coromandel Coast</p>
        <h2 className="mt-5 display text-3xl lg:text-4xl">Madras checks</h2>
        <p className="mt-6 text-[15px] leading-7 text-neutral-700">
          Madras takes its name from the coastal city now known as Chennai. The colour goes into the yarn before it
          reaches the loom. Where the threads cross, a check appears.
        </p>
        <p className="mt-4 text-[15px] leading-7 text-neutral-700">
          On our rugby, a small rust check meets a broad burgundy one at the chest. We left the edges raw so the cotton
          softens and frays with wear.
        </p>
        <Link href="/story" className="eyebrow link-under mt-8 inline-block" data-track="mark:story">
          Read our story
        </Link>
      </div>
    </section>
  )
}

function IndigoStory() {
  return (
    <section className="relative isolate my-24 md:my-[11vw] md:flex md:min-h-[45vw] md:items-center md:py-20">
      <Image
        src="/editorial/blue.webp"
        width={1536}
        height={1024}
        sizes="92vw"
        alt="Sheets of indigo cloth catching the light in a courtyard"
        className="aspect-[5/6] w-full object-cover object-[75%_center] md:absolute md:inset-0 md:-z-20 md:h-full md:aspect-auto md:object-center"
      />
      <div className="absolute inset-0 -z-10 hidden bg-linear-to-r from-[#011026]/65 via-[#011026]/30 to-transparent md:block" />
      <div className="mt-8 md:ml-[7%] md:mt-0 md:flex md:w-[39%] md:max-w-lg md:flex-col md:items-start md:justify-center md:text-white">
        <p className="eyebrow">02 &nbsp; / &nbsp; Cloth and repair</p>
        <h2 className="mt-5 display text-3xl lg:text-4xl">Indigo</h2>
        <p className="mt-5 max-w-sm text-[15px] leading-7">
          Look at the pale creases inside the elbow of a worn denim shirt. Our overshirt borrows from the way we mend a
          favourite shirt, with five fabrics laid over indigo denim and small clusters of blue stitches at the joins.
        </p>
        <Link href="/story#dyed" className="eyebrow link-under mt-7 inline-block" data-track="indigo:story">
          The story of the cloth
        </Link>
      </div>
    </section>
  )
}

function ListSignup({ interests }: { interests: { slug: string; name: string }[] }) {
  return (
    <section id="list" className="relative -mx-[4vw] scroll-mt-28 lg:min-h-[35vw] text-center text-[#103b30]">
      <div className="relative z-10 mx-auto max-w-md px-5 lg:pb-[8vw] [&_.btn]:bg-[#103b30]">
        <Emblem decorative className="mx-auto w-24 text-[#995716]" />
        <h2 className="mt-6 display text-3xl">The drop list</h2>
        <p className="mt-3 mb-7 text-sm text-neutral-600">Chapter One is coming soon. Get the release date by email.</p>
        <WaitlistForm source="home" interests={interests} cta="Notify me" />
      </div>
      <Image
        src="/editorial/coast.webp"
        alt=""
        width={2172}
        height={724}
        sizes="100vw"
        className="mt-6 w-full mix-blend-multiply sepia-[.35] lg:absolute lg:bottom-0 lg:mt-0"
      />
    </section>
  )
}
