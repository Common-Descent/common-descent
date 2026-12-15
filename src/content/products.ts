/**
 * Editorial product content, derived from the Issue 1.1 tech pack.
 *
 * Commerce fields (price, status, inventory, featured, sort) live in Supabase
 * and override the `defaults` below. Everything here is safe to edit as copy.
 * Specs are first-sample targets: confirm against the approved sample before
 * launch (see README → "Before launch").
 */

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
export type Size = (typeof SIZES)[number]

export type ProductStatus = 'live' | 'waitlist' | 'sold_out' | 'archived'

export type ProductImage = {
  src: string
  alt: string
  label: string
  width: number
  height: number
}

export type Spec = { label: string; value: string }

export type MeasurementRow = {
  name: string
  how: string
  values: Record<Size, number>
  /** Rows marked `approx` are derived guidance, not a garment measurement. */
  approx?: boolean
  range?: Record<Size, [number, number]>
}

export type Feature = { eyebrow: string; title: string; body: string; image: number }

export type ProductContent = {
  slug: string
  styleCode: string
  name: string
  colorway: string
  category: string
  tagline: string
  summary: string
  story: string[]
  fit: { label: string; note: string; bodyChestM: [number, number] }
  highlights: string[]
  materials: Spec[]
  construction: Spec[]
  care: string[]
  measurements: MeasurementRow[]
  features: Feature[]
  images: ProductImage[]
  palette: { name: string; hex: string }[]
  tags: string[]
  pairsWith: string[]
  defaults: { priceCents: number; status: ProductStatus; launchLabel: string | null }
}

/** M target body chest is 98–102 cm; the chest grade is 5 cm per size. */
function bodyChestRange(m: [number, number]): Record<Size, [number, number]> {
  const out = {} as Record<Size, [number, number]>
  SIZES.forEach((s, i) => {
    const d = (i - 2) * 5
    out[s] = [m[0] + d, m[1] + d]
  })
  return out
}

const grade = (m: number, step: number): Record<Size, number> => {
  const out = {} as Record<Size, number>
  SIZES.forEach((s, i) => (out[s] = Math.round((m + (i - 2) * step) * 100) / 100))
  return out
}

const img = (slug: string, file: string, w: number, h: number, label: string, alt: string): ProductImage => ({
  src: `/products/${slug}/${file}`,
  width: w,
  height: h,
  label,
  alt,
})

export const PRODUCTS: ProductContent[] = [
  {
    slug: 'madras-night-rugby',
    styleCode: 'CD-R04',
    name: 'Madras Night Rugby',
    colorway: 'Midnight Madras',
    category: 'Knitwear',
    tagline: 'Heavy navy terry, a raw-edged band of two Madras checks.',
    summary:
      'A boxy, dropped-shoulder rugby in dense 380 gsm cotton French terry, crossed by a raw-edged band of yarn-dyed Madras — small check on the right, large check on the left — under a cream twill collar.',
    story: [
      'The rugby shirt, recut in the colours of a coastal night. Madras cloth — first woven along the Coromandel coast and carried around the world — is set in a raw-edged band across a heavy, matte navy body.',
      'Two checks meet at the centre and run down each arm: a small rust-and-mustard check on the wearer’s right, a broad burgundy-and-tan check on the left. From every side the band reads a little differently.',
    ],
    fit: {
      label: 'Relaxed, boxy',
      note: 'Dropped shoulder and a straight, unribbed hem. Finished chest 124 cm in size M. Take your usual size for the intended relaxed fit.',
      bodyChestM: [98, 102],
    },
    highlights: [
      'Yarn-dyed Madras, woven — never printed',
      'Raw band edge, held by two rows of lockstitch',
      'Cream cotton twill collar, concealed two-button placket',
      'Small tonal wordmark embroidered beneath the band',
    ],
    materials: [
      { label: 'Body', value: '100% cotton compact French terry, unbrushed loopback, 380 gsm. Matte, dense face.' },
      { label: 'Collar', value: '100% cotton twill, 260 gsm, prewashed. Warm cream.' },
      { label: 'Band, right', value: '100% cotton yarn-dyed Madras, 150 gsm. Small check in rust, cream, navy and mustard.' },
      { label: 'Band, left', value: '100% cotton yarn-dyed Madras, 150 gsm. Large check in muted burgundy, tan, navy and cream.' },
      { label: 'Cuffs', value: '95% cotton, 5% elastane 2×2 rib, 420 gsm, with firm recovery.' },
      { label: 'Buttons', value: '11 mm matte tonal navy, four-hole. One spare included.' },
    ],
    construction: [
      { label: 'Band', value: '12 cm Madras band appliquéd flat over a continuous navy body, front, back and both sleeves.' },
      { label: 'Raw edge', value: 'Controlled 2–3 mm fray, secured with two lockstitch rows at 3 mm and 6 mm.' },
      { label: 'Seams', value: 'Four-thread overlock with taped shoulders; no exposed seam tails.' },
      { label: 'Collar', value: 'Two-ply bagged-out flat collar, edge-stitched at 2 mm. No separate stand.' },
      { label: 'Placket', value: 'Concealed 12 cm navy placket, reinforced at the base. Two buttons.' },
      { label: 'Cuffs & hem', value: '6 cm double-fold rib cuffs. 25 mm self-fabric hem, coverstitched — no hem rib, no vents.' },
      { label: 'Finish', value: 'Gentle softening wash only. No bleach, stone or distressing; the navy stays deep.' },
    ],
    care: [
      'Wash cold (30°C) on a gentle cycle, inside out, with similar dark colours.',
      'Mild detergent. Do not bleach.',
      'Line dry. Low iron, avoiding the embroidery.',
      'The raw Madras edge is designed to soften with wear; trim any long threads rather than pulling them.',
    ],
    measurements: [
      { name: 'Chest (flat)', how: 'Straight across, 2.5 cm below the armhole', values: grade(62, 2.5) },
      { name: 'Body length', how: 'High point of shoulder to hem', values: grade(72, 1.5) },
      { name: 'Shoulder', how: 'Shoulder point to shoulder point', values: grade(60, 2) },
      { name: 'Sleeve', how: 'Shoulder seam to cuff edge', values: grade(58, 0.5) },
      { name: 'Hem (flat)', how: 'Straight across the finished hem', values: grade(61, 2.5) },
      { name: 'Bicep (flat)', how: '2.5 cm below the armhole', values: grade(24, 1) },
      {
        name: 'Fits body chest',
        how: 'Approximate body measurement for the intended relaxed fit',
        values: grade(100, 5),
        approx: true,
        range: bodyChestRange([98, 102]),
      },
    ],
    features: [
      {
        eyebrow: 'The band',
        title: 'Two Madras, one band',
        body: 'Small check on the wearer’s right, large check on the left. They meet at the centre front and back and carry the same split down each sleeve.',
        image: 6,
      },
      {
        eyebrow: 'The edge',
        title: 'A raw edge, held',
        body: 'Yarn-dyed Madras is left raw and allowed 2–3 mm of controlled fray, then secured with two rows of lockstitch so it softens without unravelling.',
        image: 3,
      },
      {
        eyebrow: 'The collar',
        title: 'Cream twill, cleanly made',
        body: 'A two-ply cotton twill collar with no stand, over a concealed placket. The label sits centred at the neck; nothing on the outside but the band.',
        image: 5,
      },
    ],
    images: [
      img('cd-r04', '01-front.jpg', 496, 358, 'Front', 'Madras Night Rugby on a mannequin, front view: navy body with a madras band across the chest and sleeves, cream collar'),
      img('cd-r04', '02-back.jpg', 494, 358, 'Back', 'Madras Night Rugby, back view showing the band continuing across the back'),
      img('cd-r04', '03-three-quarter.jpg', 496, 366, 'Three-quarter', 'Madras Night Rugby, left three-quarter view'),
      img('cd-r04', '04-folded-front.jpg', 494, 366, 'Folded', 'Madras Night Rugby folded, showing the raw-edged small and large check band'),
      img('cd-r04', '05-folded-back.jpg', 494, 300, 'Folded, back', 'Madras Night Rugby folded, back view'),
      img('cd-r04', '06-inside-neck.jpg', 495, 300, 'Inside neck', 'Cream twill collar and centred neck label'),
      img('cd-r04', '07-detail.jpg', 495, 286, 'Wordmark', 'Close-up of the two madras checks and the tonal embroidered wordmark'),
      img('cd-r04', '08-care-label.jpg', 495, 286, 'Care label', 'Care label inside the left side seam'),
    ],
    palette: [
      { name: 'Midnight navy', hex: '#20232D' },
      { name: 'Warm cream', hex: '#D7C9AD' },
      { name: 'Rust', hex: '#9B4A2F' },
      { name: 'Mustard', hex: '#C49A45' },
    ],
    tags: ['knit', 'rugby', 'madras', 'navy', 'pattern', 'french-terry', 'top'],
    pairsWith: ['indigo-repair-overshirt'],
    defaults: { priceCents: 18500, status: 'live', launchLabel: null },
  },
  {
    slug: 'indigo-repair-overshirt',
    styleCode: 'CD-M14',
    name: 'Indigo Repair Overshirt',
    colorway: 'Washed Indigo',
    category: 'Overshirts',
    tagline: 'Rigid indigo denim, patched with five cloths and mended in blue.',
    summary:
      'A relaxed overshirt in 340 gsm rigid denim, laid with herringbone, plaid and small woven motifs, and marked at its joins with deliberate clusters of hand-look running stitch.',
    story: [
      'An overshirt built the way good indigo cloth has always been kept alive: by patching it. Indigo takes its name from the land that grew it — from the Greek indikón, “from India” — and was worn, mended and handed on long before it was ever washed to look old.',
      'Five fabrics are laid onto a continuous denim body and edged clean. Small clusters of blue running stitch mark the joins the way a careful hand would mend them, and the wordmark sits quietly on a single plaid patch at the hem.',
    ],
    fit: {
      label: 'Relaxed, straight',
      note: 'Slightly dropped shoulder, curved shirttail hem, unlined. Finished chest 120 cm in size M — easy over a tee or a knit.',
      bodyChestM: [98, 102],
    },
    highlights: [
      '340 gsm rigid 3/1 denim, pre-shrunk and washed soft',
      'Clean, turned-under patches — reinforced, never cut away',
      'Five mapped clusters of blue repair stitch',
      'Faded wordmark on the lower plaid patch only',
    ],
    materials: [
      { label: 'Body', value: '100% cotton rigid 3/1 denim, 340 gsm (about 10 oz). Pre-shrunk; washed soft but substantial.' },
      { label: 'Herringbone', value: '100% cotton yarn-dyed herringbone, 300 gsm. Charcoal indigo.' },
      { label: 'Plaid', value: '100% cotton yarn-dyed twill plaid, 240 gsm. Grey-indigo medium check.' },
      { label: 'Right pocket', value: '100% cotton woven dobby, 240 gsm. Tiny slate motif on deep indigo.' },
      { label: 'Back motif', value: '100% cotton woven dobby, 240 gsm. Muted pale-grey motif.' },
      { label: 'Buttons', value: '15 mm matte dark-brown four-hole; 11 mm at the sleeve plackets. Spares included.' },
    ],
    construction: [
      { label: 'Patches', value: 'Turned-under appliqué on a continuous denim body; 2 mm edge stitch plus a second row at 6 mm.' },
      { label: 'Repair stitch', value: 'Five clusters of three 8 mm bars in washed-denim blue, placed at mapped junctions and locked on the reverse.' },
      { label: 'Pockets', value: 'Two functional chest pockets with pointed button flaps, double-topstitched and bartacked.' },
      { label: 'Collar', value: 'Two-piece collar and stand, lightly fused, edge-stitched at 2 mm.' },
      { label: 'Front', value: 'Seven 15 mm buttons on a 3 cm placket. Back yoke, no pleat.' },
      { label: 'Cuffs & hem', value: '6 cm two-button adjustable cuffs, 12 cm sleeve plackets. Curved hem, double-turned 7 + 7 mm.' },
      { label: 'Finish', value: 'Mild enzyme and softening wash for gently worn indigo — no holes, bleach or grinding.' },
    ],
    care: [
      'Wash cold (30°C) on a gentle cycle, inside out, with similar dark colours.',
      'Indigo may transfer when new — keep away from light fabrics and upholstery for the first few wears.',
      'Mild detergent. Do not bleach.',
      'Line dry. Low iron, avoiding the embroidery.',
    ],
    measurements: [
      { name: 'Chest (flat)', how: 'Straight across, 2.5 cm below the armhole', values: grade(60, 2.5) },
      { name: 'Front length', how: 'High point of shoulder to front hem', values: grade(74, 1.5) },
      { name: 'Back length', how: 'High point of shoulder to centre-back hem', values: grade(76, 1.5) },
      { name: 'Shoulder', how: 'Shoulder point to shoulder point', values: grade(56, 2) },
      { name: 'Sleeve', how: 'Shoulder seam to cuff edge', values: grade(61, 0.5) },
      { name: 'Hem sweep (flat)', how: 'Across the lowest shared side-hem level', values: grade(61, 2.5) },
      { name: 'Bicep (flat)', how: '2.5 cm below the armhole', values: grade(23, 1) },
      {
        name: 'Fits body chest',
        how: 'Approximate body measurement for the intended relaxed fit',
        values: grade(100, 5),
        approx: true,
        range: bodyChestRange([98, 102]),
      },
    ],
    features: [
      {
        eyebrow: 'The repair',
        title: 'Mended, on purpose',
        body: 'Three parallel bars of running stitch, 8 mm long, at five mapped junctions. Never scattered at random, never in uniform rows.',
        image: 6,
      },
      {
        eyebrow: 'The cloth',
        title: 'Five fabrics, one shirt',
        body: 'Rigid denim, charcoal herringbone, grey-indigo plaid and two small woven motifs — each laid on, turned under and stitched twice.',
        image: 0,
      },
      {
        eyebrow: 'The mark',
        title: 'Faded by thread, not damage',
        body: 'The stacked wordmark is embroidered 38 × 13 mm in warm grey on the lower plaid patch. Its softness comes from the thread colour — nothing is abraded.',
        image: 3,
      },
    ],
    images: [
      img('cd-m14', '01-front.jpg', 500, 357, 'Front', 'Indigo Repair Overshirt on a mannequin, front view: indigo denim with herringbone, plaid and motif patches'),
      img('cd-m14', '02-back.jpg', 501, 357, 'Back', 'Indigo Repair Overshirt, back view with plaid yoke patch, herringbone panel and motif patch'),
      img('cd-m14', '03-three-quarter.jpg', 501, 363, 'Three-quarter', 'Indigo Repair Overshirt, right three-quarter view'),
      img('cd-m14', '04-folded-front.jpg', 500, 363, 'Folded', 'Indigo Repair Overshirt folded, showing chest pockets and the lower plaid patch with wordmark'),
      img('cd-m14', '05-folded-back.jpg', 501, 315, 'Folded, back', 'Indigo Repair Overshirt folded, back view with repair stitch clusters'),
      img('cd-m14', '06-inside-neck.jpg', 500, 315, 'Inside neck', 'Woven neck label inside the denim collar'),
      img('cd-m14', '07-detail.jpg', 501, 294, 'Patch & logo', 'Close-up of the lower plaid patch with embroidered wordmark and blue repair stitches'),
      img('cd-m14', '08-care-label.jpg', 500, 294, 'Care label', 'Care label inside the left side seam'),
    ],
    palette: [
      { name: 'Deep indigo', hex: '#202B3A' },
      { name: 'Charcoal herringbone', hex: '#3F4650' },
      { name: 'Grey-indigo plaid', hex: '#5A5E63' },
      { name: 'Warm grey thread', hex: '#9A968C' },
    ],
    tags: ['woven', 'overshirt', 'denim', 'indigo', 'patchwork', 'repair', 'outerwear'],
    pairsWith: ['madras-night-rugby'],
    defaults: { priceCents: 26500, status: 'waitlist', launchLabel: 'Chapter One — second release' },
  },
]

export const getContent = (slug: string) => PRODUCTS.find((p) => p.slug === slug)
