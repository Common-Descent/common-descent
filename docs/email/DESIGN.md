# Common Descent email

The [storefront](https://cmndescent.com/) desktop capture on 15 December 2026 showed a small centered wordmark, ivory margins and a wide Chapter One photograph. The reference image is [here](storefront.jpg). Firecrawl reported Helvetica Neue and the paper, ink and gold values in `src/app/globals.css`.

The email adapts that composition to a 620px table. It puts the signup details before the photograph so the receipt works even with remote images disabled. The paper is #fcf8ef and the ink is #0c3027. The small caption uses #815421 for contrast on paper. The heading uses Georgia with Times as a fallback and body text uses the storefront’s Helvetica stack. The photo inset changes from 24px to 12px below 480px. These are email design choices, not measurements from a mail client.

The wordmark and carriage are PNG exports from `public/brand`. Campaign crops are JPEGs from `public/editorial`. Social links must share the public product or collection URL only. Keep private preference tokens in the signed fragment. The text alternative retains the full unsubscribe URL.

Only confirmations are wired to Resend. Preview date and launch drafts in /admin/emails. They have no audience, scheduler or send action. Review consent, release timing, mailing address and unsubscribe handling before implementing a campaign. A single-piece signup requests one release notice.

Run `node --experimental-strip-types --test tests/drop-email.test.mjs` from the repo root. Chromium renders do not establish Gmail, Outlook or Apple Mail parity.

The launch welcome uses an AI-generated New York taxi scene. The 1672 × 941 source was upscaled for [the 4K export](after-hours-4k.jpg). The 1144 × 644 email JPEG comes directly from the source. See the [mobile](welcome-mobile.png) and [desktop](welcome-desktop.png) previews.
