// Run against a local Next server after building with the matching public origin.
import assert from 'node:assert/strict'
const server = new URL(process.argv[2] ?? 'http://localhost:3000')
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? server).origin
async function get(path) {
  const response = await fetch(new URL(path, server), { headers: { 'User-Agent': 'Googlebot' }, redirect: 'manual' })
  assert.equal(response.status, 200, path)
  return response.text()
}
const robots = await get('/robots.txt')
assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
for (const path of ['/admin', '/api/']) assert.ok(robots.includes('Disallow: ' + path))
const guide = await get('/llms.txt')
assert.match(guide, /^# Common Descent/)
const sitemap = await get('/sitemap.xml')
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => new URL(m[1]))
const paths = new Set(urls.map((url) => url.pathname))
assert.equal(paths.size, urls.length)
for (const path of ['/', '/story', '/shop', '/client-care', '/privacy', '/terms']) assert.ok(paths.has(path))
const titles = new Set()
for (const url of urls) {
  assert.equal(url.origin, origin)
  assert.doesNotMatch(url.pathname, /^\/(admin|api|unsubscribe)/)
  assert.ok(guide.includes('(' + url.href + ')'), url.href)
  const html = await get(url.pathname)
  for (const link of ['/privacy','/terms','/client-care#shipping']) assert.ok(html.includes('href="'+link+'"'), link)
  assert.match(html,/mailto:cmndescent@gmail.com/)
  assert.doesNotMatch(html,/data-track="header:bag"|>Add to bag</)
  if(url.pathname.startsWith('/products/'))assert.match(html,/Coming soon/i)
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, url.href)
  assert.equal(new URL(html.match(/<link rel="canonical" href="([^"]+)"/)[1]).href, url.href)
  assert.equal(new URL(html.match(/<meta property="og:url" content="([^"]+)"/)[1]).href, url.href)
  assert.match(html, /<meta name="description" content="[^"]+"/)
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/)
  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  assert.ok(image?.startsWith(origin + '/social/'))
  assert.ok(html.includes('<meta name="twitter:image" content="' + image + '"'))
  const art = await fetch(new URL(new URL(image).pathname, server), { method: 'HEAD' })
  assert.equal(art.status, 200)
  assert.match(art.headers.get('content-type'), /^image\//)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title?.includes('Common Descent') && !titles.has(title), url.href)
  titles.add(title)
  const nodes = Array.from(html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs), (m) =>
    JSON.parse(m[1]),
  ).flatMap((d) => d['@graph'] ?? [d])
  const types = nodes.map((n) => n['@type'])
  if (url.pathname === '/') assert.ok(types.includes('Organization') && types.includes('WebSite'))
  if (url.pathname === '/shop') assert.ok(types.includes('CollectionPage'))
  if (url.pathname.startsWith('/products/')) {
    assert.ok(types.includes('Product') && types.includes('BreadcrumbList'))
    assert.doesNotMatch(JSON.stringify(nodes), /PreOrder/)
  }
  console.log(url.pathname, title, types.join(', '))
}
for (const link of guide.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) assert.ok(paths.has(new URL(link[1]).pathname))
assert.equal((await fetch(new URL('/products/_unknown', server))).status, 404)
