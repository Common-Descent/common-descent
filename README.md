# Common Descent

Storefront and house console for Common Descent — Chapter One.

- The storefront previews the collection with optional size preferences, individual email alerts and a full release list. Read [launch decisions](research/preview.md) before publishing.
- **Admin** at `/admin`: visitors, sessions, product views and active view time, clicks, the funnel, the waitlist (with CSV export), orders, product management and personalization performance.
- **Personalization**: the storefront reorders itself per visitor, based on what they spend time with. A bandit learns which piece earns attention in each slot.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4 and Supabase. Without keys, the local catalog is available and tracking is disabled. Signups require a database and return an explicit error without one.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase keys
npm run dev
```

Open http://localhost:3000. The admin console is at http://localhost:3000/admin.

## Connect Supabase

Project: `https://zyvfqedarecduesdnyif.supabase.co`

1. **Keys.** In Supabase → Project Settings → API Keys, copy the publishable key into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the secret key into `SUPABASE_SECRET_KEY`. The legacy `anon` / `service_role` keys also work (see `.env.example`).
2. **Schema.** In the SQL editor, run the files in `supabase/migrations/` in order, then `supabase/seed.sql`. Apply each migration once. Check the target project and migration history before changing a hosted database.
3. **Admin login.** In Authentication → Users, add a user with an email and password (turn off public sign-ups in Authentication → Providers if you don't want customers creating accounts). Then grant it admin rights:

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'you@yourdomain.com';
   ```

4. Restart `npm run dev` and sign in at `/admin/login`.

### How the data is protected

- Row-level security is on for every table. Visitors can read only the non-archived products.
- Analytics ingest (`ingest`) and waitlist writes (`join_waitlist`) are Postgres functions that only the server's secret key can call, through `/api/track` and `/api/waitlist`. Both routes validate input and rate-limit by IP. Analytics also filters bots.
- Every admin function checks `is_admin()` inside Postgres. Admin pages also check the session in `src/proxy.ts` and again in each page (`requireAdmin()`).
- Signing in to the admin console sets a `cd_internal` cookie, so your own browsing is left out of the analytics. Toggle it with **Exclude my visits** in the sidebar.

## Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel (framework: Next.js; no other configuration needed).
2. Add the variables from `.env.example` under Project → Settings → Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
3. Deploy. Visitor location (country, region, city) comes from Vercel's geo headers, so it shows only on Vercel deployments, not on localhost.

## Where things live

| Path | What |
|---|---|
| `src/content/products.ts` | Original sample details: story, fit, materials, construction, care, measurements, features, images, palette. Keyed by slug. |
| `supabase/seed.sql` | Commerce fields: price, status, launch label, featured flag, sort order. Edit them live in `/admin/products`. |
| `public/products/`, `public/brand/`, `public/editorial/` | Product images, vector logos (`wordmark.svg`, `emblem.svg`, `lockup.svg`) and editorial images. |
| `src/app/(store)/` | Storefront routes. |
| `src/app/admin/` | Admin console, sign-in and server actions. |
| `src/lib/analytics/` | First-party tracker: page views, active time, scroll depth, clicks and commerce events. |
| `src/lib/personalization/` | Visitor profile (client) and the ranking engine (server). |
| `src/app/api/` | `track`, `waitlist` and `checkout` endpoints. |
| `src/proxy.ts` | Admin session refresh and real 404 responses for unknown product URLs. |

## Managing the collection

Apply migrations through `20261215080000_preview_cms.sql`. This intentionally moves non-archived pieces into preview. In `/admin/products`, open **Add a piece** and enter the copy, unique style code and permanent URL slug. Save as a hidden draft or choose **Coming soon** to list it. Each new public piece needs a photo and description. Inventory changes are recorded by size with staff ID and UTC time. A blank count means uncounted, while zero means none. Reload if an edit conflicts. The CMS manages one stock pool, without warehouse transfers or order deductions.

Upload up to 16 JPEG, WebP or PNG originals per piece. The server strips metadata and stores compressed WebP in Postgres. Each photo is limited to 12 MB input, 50 megapixels and 2 MiB output. Only assets attached to a public preview are readable by anonymous clients. Previously public copies may remain cached. Removing a photo detaches it and retains the source record. Review unattached records before deleting. The first upload replaces the seed gallery. The original editorial chapters, specification tables and brand campaign are maintained in code.

## Analytics

The tracker is first-party and cookie-light; there are no third-party scripts. It records:

- **Page views**, with active time (the tab is visible and the visitor isn't idle) and maximum scroll depth.
- **Clicks** on links and buttons. Add `data-track="name"` to give an element a stable label.
- **Commerce events**: image views, size selections, size-guide use, item alerts and list joins.

Events are sent in batches every 10 seconds and when the page is hidden.

Optional analytics and personalisation require affirmative consent. Global Privacy Control blocks them. Signup records have no visitor identifier.

## Personalization

After consent, the browser keeps a small interest profile in local storage and a cookie. The profile builds from views, active time, sizes chosen, size-guide use, waitlist joins and campaign tags, and it fades with a 14-day half-life. The server ranks products with:

```
score = 0.65 × affinity + 0.35 × Thompson-sampled click rate + merchandising
```

This applies to the home collection, the shop grid and "Complete the chapter" on product pages. Impressions and clicks are logged per slot, so the bandit learns from real traffic. See `/admin/personalization`.

Ranked content always streams behind a fallback that shows the default order, so personalization never blocks the page or shifts the layout.

## Payments

Checkout returns HTTP 403. No cart is mounted. Future payment work is deferred.

## List delivery and discovery

Apply the migrations in order, including `20261215070000_waitlist_notifications.sql`. It separates opening alerts from general newsletters for the same address and records confirmation delivery. The admin list and CSV filters distinguish the two.

With only Supabase configured, signups persist without sending mail. To send signup confirmations set `RESEND_API_KEY`, `RESEND_FROM` (verified sender) and `LIST_SIGNING_SECRET` (stable random value of at least 32 characters) in server environment variables. A failed confirmation leaves the signup intact and surfaces a warning. Submitting again retries a missing receipt with the same Resend idempotency key. Unsubscribe links require a POST after explicit confirmation. Release announcements remain a separate editorial decision. No automated campaign goes out when product status changes.

See [discovery research](research/discovery.md) and the [keyword data](research/fashion-search.csv). With the site running, run `node scripts/check-discovery.mjs http://localhost:3000` to verify canonical URLs, discovery endpoints, metadata, structured data and image responses. Set `NEXT_PUBLIC_SITE_URL` to the same origin used at build time. Regenerate the committed branded previews and 9∶16 assets with `node scripts/social-assets.mjs` when changing campaign art. Mobile sharing depends on the browser and installed apps. Saving a file and copying a link are available independently.

## Before launch

- [ ] **Prices** in `supabase/seed.sql` are placeholders ($185 and $265). Set the real prices in `/admin/products`.
- [ ] **Care and spec copy** in `src/content/products.ts` is drawn from Tech Pack v2 (Issue 1.1). Confirm the care instructions with the factory's care label.
- [ ] **Shipping and returns terms** on `/client-care` are deliberately left general. Add the real policy.
- [ ] **Privacy page**: add your legal entity, address and data-retention period, and have it reviewed for your markets.
- [ ] **Photography**: product images are crops from the tech pack renders (about 500 px wide). Add approved photography in the CMS.
- [ ] **Contact email**: verify delivery to cmndescent@gmail.com.
- [ ] Confirm cookie and email consent language with market-specific counsel.
- [ ] Turn off public sign-ups in Supabase Auth.

## Scripts

```bash
npm run dev     # local development
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

### Temporary launch page

The default mode shows the New York and Chennai signup and sends one launch confirmation for a new full-list signup. The shop, product pages, story and client care use temporary redirects. Privacy and terms open on the homepage. Admin and signed subscription management stay available. This suppresses public storefront navigation, not access to existing public files or historical deployments.

To reopen, set `STOREFRONT_MODE=store` in Vercel Production and rebuild. This restores the catalog preview, normal emails, SEO and navigation. It does not activate checkout. There is no date-based switchover.
