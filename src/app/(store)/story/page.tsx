import Image from 'next/image'
import { Emblem } from '@/components/brand/marks'
import { JsonLd } from '@/components/store/json-ld'
import { Reveal } from '@/components/store/reveal'
import Link from '@/components/store/store-link'
import { getProducts } from '@/lib/catalog'
import { absolute, organization, pageMeta } from '@/lib/discovery'
import styles from './story.module.css'

const title = 'The Memory of Cloth'
const description =
  'How Indian textiles shape the menswear of Common Descent. A photo essay on Madras checks, indigo denim and the intimate work of repair.'
export const metadata = pageMeta('/story', title + ' · Indian Textiles', description, 'story')

export default async function StoryPage() {
  const products = await getProducts()
  const rugby = products.find((p) => p.slug === 'madras-night-rugby')
  const shirt = products.find((p) => p.slug === 'indigo-repair-overshirt')
  return (
    <article className={styles.feature}>
      <JsonLd
        data={{
          '@type': 'AboutPage',
          url: absolute('/story'),
          name: title,
          about: organization,
          mainEntity: {
            '@type': 'Article',
            headline: title,
            description,
            author: organization,
            image: ['monsoon', 'loom', 'blue', 'cuff'].map((name) => absolute('/editorial/' + name + '.webp')),
          },
        }}
      />
      <header className={styles.cover}>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/editorial/monsoon-mobile.webp" />
          <Image
            src="/editorial/monsoon.webp"
            alt="A man in an indigo overshirt looking out to sea beneath monsoon clouds"
            fill
            unoptimized
            fetchPriority="high"
            loading="eager"
          />
        </picture>
        <div className={styles.headline}>
          <h1>{title}</h1>
          <Link href="#opening">
            Read the story <span aria-hidden>↓</span>
          </Link>
        </div>
      </header>

      <div id="opening" className={styles.opening}>
        <Reveal>
          <p className={styles.lead}>You can tell which wrist held the watch long after the watch is gone.</p>
          <p className={styles.body}>
            One cuff is a shade paler than the other. A button hangs by a thread of the wrong colour. Somewhere along
            the way, somebody sat down with a needle and the only spool they could find.
          </p>
          <p className={styles.body}>
            We called our label <em>Common Descent</em> because we see a family resemblance in clothes. A check from the
            Coromandel coast turns up on a rugby shirt. The stitches that once kept a work shirt in use become the first
            lines we draw on a new one.
          </p>
        </Reveal>
      </div>

      <div id="woven" className={styles.weave}>
        <Reveal as="figure" className={styles.loom}>
          <div className={styles.frame}>
            <Image
              src="/editorial/loom.webp"
              alt="A wooden shuttle crossing rust and indigo yarn on a loom"
              fill
              sizes="(min-width: 760px) 44vw, 85vw"
            />
          </div>
          <figcaption>Madras on the loom</figcaption>
        </Reveal>
        <Reveal className={styles.column}>
          <h2>Where the checks meet</h2>
          <p className={styles.body}>
            Follow a single rust thread across a length of Madras. It passes through mustard, navy and cream. The thread
            stays rust. The colour you see changes with every crossing.
          </p>
          <p className={styles.body}>
            On our rugby, we let two scales of check run towards one another from opposite sleeves. They meet over the
            breastbone. Along the raw edge, you can pick out the individual yarns again.
          </p>
          {rugby && (
            <Link className={styles.noteLink} href={'/products/' + rugby.slug}>
              {rugby.name} ↗
            </Link>
          )}
        </Reveal>
      </div>

      <figure id="dyed" className={styles.blue}>
        <Image
          src="/editorial/blue.webp"
          alt="Sheets of indigo cloth lifting in the wind in a sunlit courtyard"
          fill
          sizes="100vw"
        />
        <figcaption>
          <Reveal>
            <h2>Blue leaves slowly</h2>
            <p className={styles.body}>
              First at the fold of the elbow. Then along the ridge of a seam. A new indigo shirt has one shade of blue.
              Give it a few years and try counting them.
            </p>
          </Reveal>
        </figcaption>
      </figure>

      <div id="mended" className={styles.repair}>
        <Reveal className={styles.column}>
          <h2>The second hand</h2>
          <p className={styles.body}>
            There is the hand that makes a shirt, and there is the hand that mends it. The second knows exactly where
            the cloth gave way.
          </p>
          <p className={styles.body}>
            In our first denim overshirt, five cloths sit against one another. At their joins we placed short runs of
            blue stitch, close enough in colour to disappear from across the room. You have to come near to see them.
          </p>
          {shirt && (
            <Link className={styles.noteLink} href={'/products/' + shirt.slug}>
              {shirt.name} ↗
            </Link>
          )}
        </Reveal>
        <Reveal as="figure" className={styles.cuff}>
          <div className={styles.frame}>
            <Image
              src="/editorial/cuff.webp"
              alt="A needle and a length of blue thread beside a patchworked denim cuff"
              fill
              sizes="(min-width: 760px) 40vw, 82vw"
            />
          </div>
          <figcaption>Running stitch, indigo on indigo</figcaption>
        </Reveal>
      </div>

      <Reveal className={styles.end}>
        <Emblem decorative className="mx-auto w-24" />
        <p>
          Beneath the parasol on our carriage, there’s room for the weaver, the wearer and whoever threads the needle
          next.
        </p>
        <Link className={styles.noteLink} href="/shop" data-track="story:shop">
          Discover Chapter One →
        </Link>
      </Reveal>
    </article>
  )
}
