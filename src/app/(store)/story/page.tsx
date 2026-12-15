import { pageMeta, absolute, organization } from '@/lib/discovery'
import { JsonLd } from '@/components/store/json-ld'
import Image from 'next/image'
import Link from '@/components/store/store-link'
import { Emblem } from '@/components/brand/marks'
import { ProductCard } from '@/components/store/product-card'
import { Reveal } from '@/components/store/reveal'
import { WaitlistForm } from '@/components/store/waitlist-form'
import { getProducts } from '@/lib/catalog'
import { getContent } from '@/content/products'

export const metadata = pageMeta(
  '/story',
  'Indian Textiles in Contemporary Menswear',
  'Why Common Descent pairs Indian textile traditions with sportswear and workwear. Trace Madras checks from the Coromandel coast and see how indigo wears.',
)

export default async function StoryPage() {
  const products = await getProducts()
  const rugby = getContent('madras-night-rugby')!
  const overshirt = getContent('indigo-repair-overshirt')!

  const chapters = [
    {
      n: 'I',
      title: 'Woven',
      image: rugby.images[6],
      body: [
        'Madras takes its name from the city on the Coromandel coast where the cloth was first traded. Its checks are not printed onto the fabric: the yarns are dyed first and the pattern is built thread by thread on the loom.',
        'On the Madras Night Rugby, two of those checks — one small, one broad — meet at the centre of the chest as a raw-edged band. The edge is left open on purpose, held down by two rows of stitching, so it softens a little more every time it is worn.',
      ],
    },
    {
      n: 'II',
      title: 'Dyed',
      image: overshirt.images[0],
      body: [
        'Indigo is one of the oldest dyes there is, and its name still carries its origin: from the Greek indikón, “from India”. It sits on the outside of the yarn rather than soaking through, which is why denim fades where it is worn and keeps a record of the person who wore it.',
        'The Indigo Repair Overshirt starts from rigid 340 gsm denim, pre-shrunk and given a mild enzyme wash, so the cloth begins its life already a little lived in.',
      ],
    },
    {
      n: 'III',
      title: 'Mended',
      image: overshirt.images[6],
      body: [
        'Repair is the oldest kind of care. A patch, a few lines of running stitch: the marks of a garment someone thought was worth keeping.',
        'We place them with intent: five cloths turned under and stitched twice onto the body, and five mapped clusters of blue running stitch where they meet. Nothing is distressed for effect — no holes, no bleach, no grinding.',
      ],
    },
  ]

  return (
    <div className="pt-24 md:pt-[104px]">
      <JsonLd
        data={{
          '@type': 'AboutPage',
          url: absolute('/story'),
          name: 'The story of Common Descent',
          about: organization,
        }}
      />
      <section className="mx-auto max-w-[1600px] px-5 pb-16 pt-14 md:px-10 md:pb-24 md:pt-20">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow pt-4 text-taupe md:col-span-3">About Common Descent</p>
          <h1 className="display text-[clamp(3rem,7.5vw,7.5rem)] md:col-span-9">
            Every thread leads back <em className="font-light text-oxblood">somewhere</em>.
          </h1>
          <p className="mt-4 max-w-xl leading-7 md:col-span-8 md:col-start-4">
            Common Descent is a contemporary menswear label rooted in Indian textile traditions. We start with familiar
            streetwear shapes, from the rugby shirt to the denim overshirt, and look at what a check, a patch or a line
            of stitching can tell us about where they came from.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-bone md:aspect-[21/9]">
          <Image
            src="/editorial/mockup.jpg"
            alt="The Common Descent emblem printed on warm paper beside a leather hang tag on madras plaid"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1600px) 1520px, 100vw"
            quality={90}
            className="object-cover"
          />
        </div>
      </section>

      {/* The name */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid gap-10 md:grid-cols-12">
          <p className="eyebrow pt-3 text-taupe md:col-span-3">The name</p>
          <div className="md:col-span-8">
            <Reveal>
              <p className="display text-[clamp(1.9rem,3.4vw,3.25rem)] !leading-[1.1]">
                In biology, <em>common descent</em> is the idea that every living thing shares an ancestor somewhere
                back along the line. We think cloth works the same way.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-12 grid gap-8 text-[15px] leading-relaxed text-ink/75 sm:grid-cols-2">
                <p>
                  A check woven on one coast turns up, generations later, on a rugby pitch. A dye named for the land
                  that grew it becomes the colour of work clothes everywhere. Garments carry their history with them,
                  and pick up more along the way.
                </p>
                <p>
                  Common Descent makes clothes from that shared lineage. We cut them for now, build them to be worn in,
                  and hope they are mended and handed on — so the line keeps going.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Chapters */}
      <section className="grain bg-ink text-ivory">
        <div className="relative z-[2] mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
          <div className="grid gap-8 md:grid-cols-12">
            <p className="eyebrow pt-3 text-gold md:col-span-3">Three habits</p>
            <h2 className="display text-[clamp(2.75rem,5.5vw,5.5rem)] md:col-span-9">Woven. Dyed. Mended.</h2>
          </div>
          <div className="mt-20 space-y-24 md:mt-28 md:space-y-36">
            {chapters.map((c, i) => (
              <article
                key={c.n}
                id={c.title.toLowerCase()}
                className="scroll-mt-32 grid items-center gap-10 md:grid-cols-12"
              >
                <Reveal className={`md:col-span-6 ${i % 2 ? 'md:order-2 md:col-start-7' : ''}`}>
                  <div className="relative mx-auto aspect-[3/2] max-w-[640px] overflow-hidden bg-moss">
                    <Image
                      src={c.image.src}
                      alt={c.image.alt}
                      fill
                      sizes="(min-width: 768px) 640px, 100vw"
                      quality={90}
                      className="object-cover"
                    />
                  </div>
                </Reveal>
                <Reveal
                  delay={120}
                  className={`md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}
                >
                  <p className="serif text-6xl italic text-gold/80">{c.n}</p>
                  <h3 className="display mt-3 text-5xl">{c.title}</h3>
                  <div className="mt-6 max-w-md space-y-4 leading-relaxed text-ivory/70">
                    {c.body.map((p) => (
                      <p key={p.slice(0, 24)}>{p}</p>
                    ))}
                  </div>
                </Reveal>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The mark */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid items-center gap-14 md:grid-cols-12">
          <Reveal className="flex justify-center md:col-span-5">
            <Emblem className="w-[min(80vw,420px)] text-oxblood" />
          </Reveal>
          <Reveal delay={120} className="md:col-span-6 md:col-start-7">
            <p className="eyebrow text-taupe">The mark</p>
            <h2 className="display mt-4 text-[clamp(2.5rem,4.6vw,4.5rem)]">A journey, and the people it carries.</h2>
            <div className="mt-8 max-w-lg space-y-5 leading-relaxed text-ink/75">
              <p>
                Our emblem is a horse-drawn carriage beneath a parasol: the kind of journey that carries people — and
                their cloth — from one place to the next.
              </p>
              <p>
                It is a reminder that clothing travels. On the pieces themselves, only our name appears, and quietly:
                tonal beneath the rugby&rsquo;s band, warm grey on the overshirt&rsquo;s lower plaid patch. Present if
                you look for it, never the point.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <h2 className="display text-5xl">Inside Common Descent</h2>
        <h3 className="serif mt-10 text-3xl">What does Common Descent mean?</h3>
        <p className="mt-3 leading-7">
          Our name refers to the shared ancestry of clothes. A check woven on the Coromandel coast can turn up in a
          rugby shirt generations later. Our carriage emblem follows that journey.
        </p>
        <h3 className="serif mt-8 text-3xl">What makes a Madras check?</h3>
        <p className="mt-3 leading-7">
          Coloured yarns cross on the loom to form the pattern. On our rugby, a fine rust check meets a larger burgundy
          check at the centre seam. The raw edge shows the individual threads.
        </p>
        <h3 className="serif mt-8 text-3xl">How does Chapter One fit?</h3>
        <p className="mt-3 leading-7">
          Both pieces have dropped shoulders. The rugby is boxy with a straight hem. The overshirt has a curved hem and
          room for a layer underneath.{' '}
          <Link className="link-under" href="/client-care#sizing">
            Compare finished measurements
          </Link>
          .
        </p>
      </section>
      {/* Chapter One */}
      <section className="border-t border-ink/10 bg-paper">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
          <div className="flex flex-col justify-between gap-6 border-b border-ink/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-taupe">Where it begins</p>
              <h2 className="display mt-3 text-5xl md:text-6xl">Chapter One</h2>
            </div>
            <Link href="/shop" className="eyebrow link-under self-start sm:self-auto" data-track="story:shop">
              Preview the chapter
            </Link>
          </div>
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Signup */}
      <section className="grain bg-oxblood text-ivory">
        <div className="relative z-[2] mx-auto grid max-w-[1600px] gap-10 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
          <div className="md:col-span-6">
            <p className="eyebrow text-ivory/60">The list</p>
            <p className="display mt-4 text-[clamp(2.5rem,5vw,4.5rem)]">Follow the line.</p>
            <p className="mt-4 max-w-md text-ivory/75">One email before each release. Nothing in between.</p>
          </div>
          <div className="self-end md:col-span-5 md:col-start-8">
            <WaitlistForm source="story" tone="dark" cta="Join the list" />
          </div>
        </div>
      </section>
    </div>
  )
}
