import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { absolute } from './discovery'

function signature(id: string) {
  const secret = process.env.LIST_SIGNING_SECRET
  if (!secret || secret.length < 32) throw new Error('LIST_SIGNING_SECRET needs at least 32 characters')
  return createHmac('sha256', secret)
    .update('unsubscribe:' + id)
    .digest('hex')
}

export function validSignature(id: string, token: string) {
  return /^[a-f0-9]{64}$/.test(token) && timingSafeEqual(Buffer.from(token), Buffer.from(signature(id)))
}

export async function sendListReceipt(id: string, email: string, name?: string) {
  const key = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  if (!key || !from) throw new Error('Missing Resend configuration')

  const copy = name
    ? `We’ll write when the ${name} is available. Joining the list does not reserve a piece.`
    : 'You’ll hear from us before each new Common Descent release.'
  const unsubscribe = absolute('/unsubscribe#' + id + '.' + signature(id))
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'list-receipt/' + id,
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Common Descent · You’re on the list',
      text: `${copy}\n\nUnsubscribe from these notices: ${unsubscribe}`,
      reply_to: 'cmndescent@gmail.com',
    }),
  })
  if (!response.ok || !(await response.json()).id) throw new Error('Resend HTTP ' + response.status)
}
