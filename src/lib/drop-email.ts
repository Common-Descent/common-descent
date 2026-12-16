export type Selection = { slug: string; name: string; size?: string | null }
export type Message = { subject: string; html: string; text: string }

const ink = '#0c3027'
const paper = '#fcf8ef'
const sans = 'Helvetica Neue,Helvetica,Arial,sans-serif'
const serif = 'Georgia,Times New Roman,serif'
const art = new Map([
  ['madras-night-rugby', ['madras', 'Madras Night Rugby on the seafront']],
  ['indigo-repair-overshirt', ['indigo', 'Indigo Repair Overshirt against a carved blue door']],
])
const escape = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

type MailOptions = {
  origin: string
  unsubscribe: string
  piece?: Selection
  launchOnly?: boolean
  stage?: 'confirmation' | 'date' | 'release'
}

// Inline styles and presentation tables keep the message readable when a client drops the head.
export function dropEmail({
  origin,
  unsubscribe,
  piece,
  launchOnly,
  stage = 'confirmation',
}: MailOptions): Message {
  const base = new URL(origin).origin
  const confirm = stage === 'confirmation'
  const date = stage === 'date'
  const title = piece?.name ?? 'Chapter One'
  const selection = piece ? title + (piece.size ? ' · Size ' + piece.size : '') : 'All releases'
  const launch = launchOnly && confirm && !piece
  const path = piece ? '/products/' + encodeURIComponent(piece.slug) : '/shop'
  const publicUrl = base + path
  const [photo, alt] = launch
    ? ['soho-invitation', 'A woman steps through a dark green doorway into a warmly lit atelier in SoHo, New York.']
    : date
      ? ['loom', 'Madras checks on a wooden loom']
      : (piece && art.get(piece.slug)) || ['chapter-one', 'Common Descent, Chapter One']
  const subject = confirm
    ? piece
      ? title + ' · Alert confirmed'
      : launch
        ? 'Welcome to Common Descent'
        : 'Common Descent · You’re on the list'
    : date
      ? 'Chapter One · The release date'
      : title + ' · Now available'
  const heading = confirm
    ? piece
      ? 'Your alert is set.'
      : 'You’re on the list.'
    : date
      ? 'Save the date.'
      : title
  const copy = launch
    ? 'We’ll email you the release date for Chapter One, our first collection.'
    : confirm
      ? piece
        ? 'We’ll email you once when this piece is available. This alert doesn’t reserve one.'
        : 'We’ll write before each new release, starting with Chapter One.'
      : date
        ? 'Our first collection opens on [release date and time]. Two pieces trace the checks of Madras and the deep blues of indigo.'
        : piece
          ? 'The piece you asked about is now available. This is the one release notice you requested.'
          : 'Chapter One is now available. Discover the Madras Night Rugby and Indigo Repair Overshirt.'
  const cta = confirm
    ? 'Manage my alert' + (piece ? '' : 's')
    : date
      ? 'Read the story'
      : piece
        ? 'View the piece'
        : 'Explore Chapter One'
  const action = confirm ? unsubscribe : date ? base + '/story' : publicUrl
  const preheader = launch
    ? 'You’re on the list for Chapter One, our first collection.'
    : confirm
      ? selection + ' · Your signup is confirmed. No further action is needed.'
      : copy
  const note = 'The checks of Madras are part of our Indian heritage. In Chapter One, we’ve reimagined them for the way we dress in New York.'
  const closing = 'Thank you for being here from the beginning.'
  const share = title + ' by Common Descent'
  const links = [
    ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(share + ' ' + publicUrl)],
    ['Email', 'mailto:?subject=' + encodeURIComponent(share) + '&body=' + encodeURIComponent(publicUrl)],
    [
      'X',
      'https://twitter.com/intent/tweet?text=' +
        encodeURIComponent(share) +
        '&url=' +
        encodeURIComponent(publicUrl),
    ],
    [
      'Story image',
      base +
        '/social/' +
        (launch ? 'rooftops' : piece && art.has(piece.slug) ? piece.slug : 'chapter-one') +
        '-story.jpg',
    ],
  ]
  const link = (label: string, url: string) =>
    `<a href="${escape(url)}" style="display:inline-block;padding:11px 9px;color:#f8f0df;text-decoration:underline;font:13px/22px ${sans}">${label}</a>`
  const footer = confirm
    ? 'You requested this confirmation at cmndescent.com.'
    : 'Preview only · Mailing address required before release.'
  const photograph = `<tr><td align="center" class="edge" style="padding:0 24px"><img src="${base}/email/${photo}.jpg" width="572" alt="${escape(alt)}" style="display:block;border:0;width:100%;height:auto;max-width:572px"></td></tr>`
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(subject)}</title>
<style>@media only screen and (max-width:480px){.body{padding:0!important}.welcome{padding:0 22px 28px!important}.letter{padding:28px 24px 32px!important}.intro{padding:8px 20px 30px!important}.headline{font-size:35px!important;line-height:41px!important}.edge{padding:0 12px!important}.foot{padding:24px 12px!important}.mark{width:118px!important}}</style></head>
<body style="margin:0;padding:0;background:#eeeae2">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${escape(preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#eeeae2">
<tr><td align="center" class="body" style="padding:28px 8px">
<!--[if mso]><table role="presentation" width="620" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${paper}" style="max-width:620px;color:${ink};font-family:${sans}">
${launch ? `
<tr><td align="center" style="padding:36px 16px 32px">
<img width="106" style="display:block;border:0" src="${base}/email/wordmark.png" alt="Common Descent"></td></tr>
<tr><td class="welcome" align="center" style="padding:0 48px 34px">
<h1 style="margin:0 0 14px;font:normal 34px/41px ${serif};letter-spacing:-0.6px;color:${ink}">${escape(heading)}</h1>
<p style="max-width:385px;margin:0 auto;font:15px/24px ${sans};color:${ink}">${escape(copy)}</p>
</td></tr>
${photograph}
<tr><td class="letter" align="center" style="padding:34px 48px 38px;color:${ink}">
<p style="max-width:424px;margin:0 auto;font:21px/30px ${serif}">${escape(note)}</p>
<p style="margin:22px 0 0;font:15px/23px ${sans}">${escape(closing)}</p>
</td></tr>` : `
<tr><td align="center" style="padding:26px 0">
<img class="mark" width="132" style="display:block;border:0" src="${base}/email/wordmark.png" alt="Common Descent"></td></tr>
<tr><td class="intro" align="center" style="padding:12px 60px 36px">
<p style="margin:0 0 12px;font:11px/16px ${sans};letter-spacing:2px;color:#815421">${confirm ? 'SIGNUP CONFIRMED' : 'CHAPTER ONE'}</p>
<h1 class="headline" style="margin:0 0 14px;font:normal 46px/52px ${serif};letter-spacing:-1.3px;color:${ink}">${escape(heading)}</h1>
${piece && confirm ? `<p style="margin:0 0 10px;font:600 15px/21px ${sans}">${escape(selection)}</p>` : ''}
<p style="max-width:390px;margin:0 auto 22px;font:15px/23px ${sans};color:${ink}">${escape(copy)}</p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr><td bgcolor="${ink}" align="center" style="mso-padding-alt:15px 32px"><a href="${escape(action)}" style="display:inline-block;padding:15px 32px;font:14px/19px ${sans};color:#fffaf0;text-decoration:none">${cta}</a></td></tr></table>
</td></tr>
${photograph}
<tr><td align="center" style="padding:14px 16px 24px;font:italic 16px/22px ${serif}">${escape(piece && art.has(piece.slug) ? title : 'Chapter One')}</td></tr>`}
<tr><td align="center" class="foot" bgcolor="${ink}" style="padding:28px 20px;color:#f8f0df">
<img width="66" style="display:block;margin:0 auto" src="${base}/email/emblem.png" alt="">
${launch ? '' : `<p style="margin:16px 0 0;font:11px/16px ${sans};letter-spacing:1.6px;color:#edc587">SHARE ${piece ? 'THE PIECE' : 'CHAPTER ONE'}</p>
${links.map(([name, url]) => link(name, url)).join(' ')}`}
<p style="margin:14px auto 0;padding-top:18px;border-top:1px solid #436056;max-width:420px;font:12px/19px ${sans};color:#e6dbcb">${footer}</p>
${link('Contact', 'mailto:cmndescent@gmail.com')} ${link('Privacy', base + (launch ? '/#privacy' : '/privacy'))} ${link('Unsubscribe', unsubscribe)}
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`
  const text = [
    'Common Descent',
    heading,
    piece && confirm ? selection : '',
    copy,
    launch && note,
    launch && closing,
    !confirm && cta + ' — ' + action,
    footer,
    'Contact — cmndescent@gmail.com',
    'Unsubscribe — ' + unsubscribe,
  ]
    .filter(Boolean)
    .join('\n\n')
  return { subject, html, text }
}
