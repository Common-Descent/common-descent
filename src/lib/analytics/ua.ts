/** Tiny user-agent classifier: enough for device / browser / OS breakdowns. */

const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|outbrain|pinterest\/|vkshare|w3c_validator|whatsapp|headless|lighthouse|pagespeed|gtmetrix|chrome-lighthouse|python-requests|curl\/|wget|axios|node-fetch|go-http-client|okhttp|preview/i

export function classify(ua: string | null) {
  const s = ua ?? ''
  const isBot = !s || BOT.test(s)

  const device = /ipad|tablet|(android(?!.*mobile))/i.test(s)
    ? 'Tablet'
    : /mobi|iphone|ipod|android.*mobile|windows phone/i.test(s)
      ? 'Mobile'
      : 'Desktop'

  const browser = /edg\//i.test(s)
    ? 'Edge'
    : /opr\/|opera/i.test(s)
      ? 'Opera'
      : /samsungbrowser/i.test(s)
        ? 'Samsung Internet'
        : /firefox|fxios/i.test(s)
          ? 'Firefox'
          : /crios|chrome/i.test(s)
            ? 'Chrome'
            : /safari/i.test(s)
              ? 'Safari'
              : 'Other'

  const os = /windows/i.test(s)
    ? 'Windows'
    : /iphone|ipad|ipod/i.test(s)
      ? 'iOS'
      : /mac os x|macintosh/i.test(s)
        ? 'macOS'
        : /android/i.test(s)
          ? 'Android'
          : /linux/i.test(s)
            ? 'Linux'
            : 'Other'

  return { isBot, device, browser, os }
}

export function geoFromHeaders(h: Headers) {
  const dec = (v: string | null) => {
    if (!v) return undefined
    try {
      return decodeURIComponent(v)
    } catch {
      return v
    }
  }
  return {
    country: h.get('x-vercel-ip-country') ?? undefined,
    region: dec(h.get('x-vercel-ip-country-region')),
    city: dec(h.get('x-vercel-ip-city')),
  }
}

export function clientIp(h: Headers) {
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
}
