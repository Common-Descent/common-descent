import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { dropEmail } from '../src/lib/drop-email.ts'

const origin = 'https://cmndescent.com'
const unsubscribe = origin + '/unsubscribe#sample.secret'
for (const piece of [
  undefined,
  { slug: 'madras-night-rugby', name: 'Madras Night Rugby', size: 'XS' },
  { slug: 'indigo-repair-overshirt', name: 'Indigo Repair Overshirt', size: 'M' },
  { slug: 'new-piece', name: 'Test <img onerror="alert(1)"> & label' },
]) {
  test('signup for ' + (piece?.slug ?? 'all drops'), () => {
    const { text, html, subject } = dropEmail({ origin, unsubscribe, piece })
    assert.ok(text.includes(unsubscribe))
    assert.ok(!html.includes('<img onerror'))
    assert.ok(!subject.includes('Now available'))
    assert.ok(!html.includes('release date and time'))
    if (piece?.size) assert.ok(html.includes('Size ' + piece.size))
    const links = Array.from(html.matchAll(/href="([^"]+)"/g), (m) => m[1])
    assert.equal(links.filter((x) => x === unsubscribe).length, 2)
    assert.equal(html.split('secret').length, 3)
    const whatsapp = new URL(links.find((x) => x.startsWith('https://wa.me/')))
    assert.ok(whatsapp.searchParams.get('text').endsWith(origin + (piece ? '/products/' + piece.slug : '/shop')))
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+\.(?:png|jpg))"/g)) {
      assert.ok(existsSync('public' + new URL(url).pathname))
    }
  })
}

test('launch confirmation shares only the splash page and the Manhattan rooftops campaign', () => {
  const { html, text } = dropEmail({ origin, unsubscribe, launchOnly: true })
  assert.match(html, /email\/rooftops.jpg/)
  assert.match(html, /social\/rooftops-story.jpg/)
  assert.ok(html.includes(encodeURIComponent(origin + '/')))
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    assert.doesNotMatch(decodeURIComponent(href), /\/shop|\/products\/|\/story\b/)
  }
  assert.ok(text.includes(unsubscribe))
  assert.equal(html.split('secret').length, 3)
})
