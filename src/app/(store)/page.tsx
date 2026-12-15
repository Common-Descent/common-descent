import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { Emblem } from '@/components/brand/marks'
import { Collection } from '@/components/home/collection'
import { ConciergeCard } from '@/components/store/concierge-card'
import { Reveal } from '@/components/store/reveal'
import { WaitlistForm } from '@/components/store/waitlist-form'
import { getContent } from '@/content/products'
import { getProducts } from '@/lib/catalog'
import { concierge, personalize, readProfile } from '@/lib/personalization/engine'
import { conciergeNote, rankNote } from '@/lib/personalization/notes'

export default async function HomePage() {
  const products = await getProducts()

  return (
    <>
      <Hero />
      <Manifesto />
      <Suspense fallback={<Collection items={products.map((product) => ({ product }))} />}>
        <PersonalizedCollection />
      </Suspense>
      <Making />
      <TheMark />
      <ListSignup interests={products.map((p) => ({ slug: p.slug, name: p.name }))} />
      <Suspense fallback={null}>
        <ConciergeSlot />
      </Suspense>
    </>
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

async function ConciergeSlot() {
  const [profile, products] = await Promise.all([readProfile(), getProducts()])
  const c = concierge(products, profile)
  return c ? <ConciergeCard note={conciergeNote(c)} /> : null
}

// --- static sections -------------------------------------------------------

function Hero() {
  return (
    <section className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-ivory">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(74_90_70/0.42),transparent_70%)]"
      />
      <div className="relative z-[2] flex flex-1 flex-col items-center justify-center px-6 pb-24 pt-32 text-center">
        <Emblem className="w-[min(64vw,400px)] animate-fade text-ivory" />
        <p className="eyebrow mt-12 animate-rise text-gold" style={{ animationDelay: '250ms' }}>
          Chapter One
        </p>
        <h1 className="display mt-5 animate-rise text-[clamp(3rem,7vw,6.25rem)]" style={{ animationDelay: '400ms' }}>
          Cloth with a <em className="font-light">lineage</em>.
        </h1>
        <p className="mt-6 max-w-md animate-rise text-[15px] leading-relaxed text-ivory/70" style={{ animationDelay: '550ms' }}>
          Yarn-dyed Madras and rigid indigo, recut for now — and made to be worn in, mended and handed on.
        </p>
        <div className="mt-10 flex animate-rise flex-col gap-3 sm:flex-row" style={{ animationDelay: '700ms' }}>
          <Link href="/shop" className="btn btn-ivory" data-track="hero:shop">
            Explore Chapter One
          </Link>
          <Link href="#list" className="btn btn-outline-dark" data-track="hero:list">
            Join the list
          </Link>
        </div>
      </div>
      <div className="relative z-[2] mx-auto flex w-full max-w-[1600px] items-end justify-between px-5 pb-6 text-ivory/50 md:px-10">
        <p className="eyebrow hidden !text-[10px] sm:block">CD-R04 · CD-M14</p>
        <a href="#house" className="eyebrow flex flex-col items-center gap-3 !text-[10px]" aria-label="Scroll to content">
          <span className="block h-10 w-px animate-pulse bg-ivory/40" />
          Scroll
        </a>
        <p className="eyebrow hidden !text-[10px] sm:block">Madras · Indigo · Repair</p>
      </div>
    </section>
  )
}

function Manifesto() {
  const facts = [
    { k: 'Madras', v: 'Yarn-dyed checks from the Coromandel coast — woven, never printed.' },
    { k: 'Indigo', v: 'Named for the land that grew it: from the Greek indikón, “from India”.' },
    { k: 'Repair', v: 'The oldest kind of care. Here, placed with intent and stitched to last.' },
  ]
  return (
    <section id="house" className="mx-auto max-w-[1600px] scroll-mt-24 px-5 py-28 md:px-10 md:py-44">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="eyebrow pt-3 text-taupe md:col-span-3">The house</p>
        <div className="md:col-span-9">
          <Reveal>
            <p className="display text-[clamp(2rem,3.7vw,3.6rem)] !leading-[1.08]">
              Every thread leads back somewhere. Madras checks first woven on the Coromandel coast. Indigo, named for the
              land that grew it. <em className="text-oxblood">Common Descent</em> makes clothes from that shared lineage —
              cut for now, built to be worn in, mended and handed on.
            </p>
          </Reveal>
          <div className="mt-16 grid gap-10 border-t border-ink/15 pt-8 sm:grid-cols-3">
            {facts.map((f, i) => (
              <Reveal key={f.k} delay={i * 100}>
                <p className="serif text-2xl italic">{f.k}</p>
                <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-taupe">{f.v}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Making() {
  const rugby = getContent('madras-night-rugby')!
  const overshirt = getContent('indigo-repair-overshirt')!
  const stats = [
    { n: '380', u: 'gsm', l: 'Compact cotton French terry' },
    { n: '340', u: 'gsm', l: 'Rigid 3/1 indigo denim' },
    { n: '2', u: 'checks', l: 'Madras, meeting at the centre' },
    { n: '5', u: 'repairs', l: 'Mapped clusters of running stitch' },
  ]
  const rows = [
    {
      product: rugby,
      image: rugby.images[6],
      eyebrow: 'CD-R04 · The band',
      title: 'Woven, never printed',
      body: 'Two yarn-dyed Madras checks — small on the right, broad on the left — are laid as a raw-edged band over heavy navy terry, then held by two rows of lockstitch so the edge softens without unravelling.',
    },
    {
      product: overshirt,
      image: overshirt.images[6],
      eyebrow: 'CD-M14 · The repair',
      title: 'Mended, on purpose',
      body: 'Five cloths are turned under and stitched twice onto a continuous denim body. At five mapped joins, three short bars of blue running stitch — the way a careful hand would mend it.',
    },
  ]
  return (
    <section className="grain bg-ink text-ivory">
      <div className="relative z-[2] mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow pt-3 text-gold md:col-span-3">The making</p>
          <h2 className="display text-[clamp(2.75rem,5.5vw,5.5rem)] md:col-span-9">Made to be measured.</h2>
        </div>
        <dl className="mt-16 grid grid-cols-2 gap-y-10 border-y border-ivory/15 py-10 md:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.l} delay={i * 80} className="px-1 md:border-l md:border-ivory/15 md:px-8 md:first:border-l-0 md:first:pl-0">
              <dt className="sr-only">{s.l}</dt>
              <dd>
                <span className="display tabular text-6xl md:text-7xl">{s.n}</span>
                <span className="eyebrow ml-2 text-ivory/60">{s.u}</span>
                <p className="mt-3 max-w-[22ch] text-sm text-ivory/65">{s.l}</p>
              </dd>
            </Reveal>
          ))}
        </dl>
        <div className="mt-24 space-y-24 md:space-y-32">
          {rows.map((r, i) => (
            <div key={r.title} className="grid items-center gap-10 md:grid-cols-12">
              <Reveal className={`md:col-span-6 ${i % 2 ? 'md:order-2 md:col-start-7' : ''}`}>
                <div className="relative mx-auto aspect-[495/286] max-w-[620px] overflow-hidden">
                  <Image src={r.image.src} alt={r.image.alt} fill sizes="(min-width: 768px) 620px, 100vw" quality={90} className="object-cover" />
                </div>
              </Reveal>
              <Reveal delay={120} className={`md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}>
                <p className="eyebrow text-ivory/55">{r.eyebrow}</p>
                <h3 className="display mt-4 text-5xl">{r.title}</h3>
                <p className="mt-5 max-w-md leading-relaxed text-ivory/70">{r.body}</p>
                <Link href={`/products/${r.product.slug}`} className="eyebrow link-under mt-8 inline-block" data-track={`making:${r.product.slug}`}>
                  The {r.product.name}
                </Link>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TheMark() {
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
      <div className="grid items-center gap-12 md:grid-cols-12">
        <Reveal className="relative md:col-span-6">
          <div className="relative aspect-[3/4] overflow-hidden bg-rust">
            <Image src="/editorial/hang-tag.jpg" alt="A leather-look hang tag embossed with the Common Descent emblem, resting on a woven madras plaid" fill sizes="(min-width: 768px) 46vw, 100vw" quality={90} className="object-cover" />
          </div>
          <div className="absolute -bottom-10 -right-4 hidden aspect-[3/4] w-[38%] overflow-hidden border-[10px] border-ivory shadow-xl md:block lg:-right-10">
            <Image src="/editorial/emblem-print.jpg" alt="The emblem printed in oxblood on warm paper" fill sizes="20vw" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={120} className="md:col-span-5 md:col-start-8">
          <p className="eyebrow text-taupe">The mark</p>
          <h2 className="display mt-4 text-[clamp(2.5rem,4.6vw,4.5rem)]">A journey, and the people it carries.</h2>
          <div className="mt-8 space-y-5 leading-relaxed text-ink/75">
            <p>
              Our emblem is a horse-drawn carriage beneath a parasol: the kind of journey that carries people — and their
              cloth — from one place to the next.
            </p>
            <p>
              It is a reminder that clothing travels. Across coasts, between generations, picking up its meaning on the way.
              We make pieces to keep that going.
            </p>
          </div>
          <Link href="/story" className="btn btn-outline mt-10" data-track="mark:story">
            <span>Read the story</span>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function ListSignup({ interests }: { interests: { slug: string; name: string }[] }) {
  return (
    <section id="list" className="grain scroll-mt-24 bg-oxblood text-ivory">
      <div className="relative z-[2] mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:grid-cols-12 md:px-10 md:py-32">
        <div className="md:col-span-6">
          <p className="eyebrow text-ivory/60">The list</p>
          <h2 className="display mt-4 text-[clamp(3rem,6vw,5.75rem)]">First access, quietly.</h2>
          <p className="mt-6 max-w-md leading-relaxed text-ivory/75">
            Chapter One arrives piece by piece. Join the list for release dates and early access — one email before each
            release, and nothing in between.
          </p>
        </div>
        <div className="self-end md:col-span-5 md:col-start-8">
          <WaitlistForm source="home" tone="dark" interests={interests} cta="Join the list" />
        </div>
      </div>
    </section>
  )
}
