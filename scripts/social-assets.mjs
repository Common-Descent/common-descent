import sharp from 'sharp'
import { readFile, mkdir } from 'node:fs/promises'

await mkdir('public/social', { recursive: true })
const mark = await readFile('public/brand/wordmark.svg', 'utf8')
const logo = (color, width) =>
  sharp(Buffer.from(mark.replaceAll('currentColor', color)))
    .resize(width)
    .png()
    .toBuffer()
await sharp({ create: { width: 600, height: 600, channels: 3, background: '#ffffff' } })
  .composite([{ input: await logo('#101d35', 456) }])
  .png()
  .toFile('public/social/logo.png')

for (const [name, photo] of Object.entries({
  'chapter-one': 'chapter-one',
  'madras-night-rugby': 'madras',
  'indigo-repair-overshirt': 'indigo',
})) {
  for (const vertical of [false, true]) {
    const width = vertical ? 1080 : 1200
    const height = vertical ? 1920 : 630
    const source = vertical && name === 'chapter-one' ? 'chapter-one-mobile' : photo
    const backdrop = await sharp('public/editorial/' + source + '.webp')
      .resize(width, height, { position: 'top' })
      .toBuffer()
    const shadow = Buffer.from(
      `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><linearGradient id="g" x2="0" y2="1"><stop offset="60%" stop-opacity="0"/><stop offset="100%" stop-opacity=".84"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
    )
    await sharp(backdrop)
      .composite([
        { input: shadow },
        { input: await logo('white', vertical ? 440 : 220), left: vertical ? 320 : 490, top: vertical ? 1400 : 515 },
      ])
      .jpeg({ quality: 91 })
      .toFile('public/social/' + name + (vertical ? '-story' : '') + '.jpg')
  }
}
