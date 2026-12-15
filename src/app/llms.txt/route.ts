import { launchOnly } from '@/lib/launch'
import { getProducts } from '@/lib/catalog'
import { absolute, brand, identity } from '@/lib/discovery'

export async function GET() {
  if (launchOnly)
    return new Response(
      `# ${brand}\n\n${identity} Chapter One is coming soon. No orders are open.\n\n- [Join the drop list](${absolute('/')})\n- Contact cmndescent@gmail.com\n`,
      { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    )
  const products = await getProducts()
  const links = products.map((p) => `- [${p.name}](${absolute('/products/' + p.slug)}): ${p.summary}`)
  return new Response(
    `# ${brand}

> ${identity} The label reworks sportswear and workwear through Madras checks, indigo denim and visible mending.

## The label

- [Common Descent](${absolute('/')}): Campaign and current collection.
- [The Memory of Cloth](${absolute('/story')}): The origins of Common Descent, Madras weaving on the Coromandel coast, indigo and repair.

## Collection

- [Preview Chapter One](${absolute('/shop')}): Coming soon. Join the drop list to hear about availability. Waitlists do not reserve stock or place orders.
${links.join('\n')}

## Customer information

- [Client care](${absolute('/client-care')}): Sizing, shipping, returns and contact at cmndescent@gmail.com.
- [Terms and conditions](${absolute('/terms')}): Preview and drop alert terms.
- [Privacy](${absolute('/privacy')}): Data collection and visitor choices.
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  )
}
