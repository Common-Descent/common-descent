# Common Descent

Storefront and house console for Common Descent — Chapter One.

- **Storefront**: an editorial home page, a shop, detailed product pages (gallery and lightbox, size guide with cm/in and a size advisor, sticky buy bar), a bag, product waitlists and a newsletter list, plus story, client care and privacy pages.
- **Admin** at `/admin`: visitors, sessions, product views and active view time, clicks, the funnel, the waitlist (with CSV export), orders, product management and personalization performance.
- **Personalization**: the storefront reorders itself per visitor, based on what they spend time with. A bandit learns which piece earns attention in each slot.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4 and Supabase. It runs without any keys: the catalog falls back to local data, tracking is dropped and waitlist signups run in demo mode in development.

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
2. **Schema.** In the SQL editor, run the files in `supabase/migrations/` in order, then `supabase/seed.sql`. All can be re-run safely. With the Supabase CLI, `supabase db push` applies the migrations. (Already applied to the project above.)
3. **Admin login.** In Authentication → Users, add a user with an email and password (turn off public sign-ups in Authentication → Providers if you don't want customers creating accounts). Then grant it admin rights:

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'you@yourdomain.com';
   ```

4. Restart `npm run dev` and sign in at `/admin/login`.

### How the data is protected

- Row-level security is on for every table. Visitors can read only the non-archived products.
- Analytics ingest (`ingest`) and waitlist writes (`join_waitlist`) are Postgres functions that only the server's secret key can call, through `/api/track` and `/api/waitlist`. Both routes validate input, rate-limit per IP and ignore bots.
- Every admin function checks `is_admin()` inside Postgres. Admin pages also check the session in `src/proxy.ts` and again in each page (`requireAdmin()`).
- Signing in to the admin console sets a `cd_internal` cookie, so your own browsing is left out of the analytics. Toggle it with **Exclude my visits** in the sidebar.

## Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel (framework: Next.js; no other configuration needed).
2. Add the variables from `.env.example` under Project → Settings → Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
3. Deploy. Visitor location (country, region, city) comes from Vercel's geo headers, so it shows only on Vercel deployments, not on localhost.

## Where things live

| Path | What |
|---|---|
| `src/content/products.ts` | All product copy: story, fit, materials, construction, care, measurements, features, images, palette. Keyed by slug. |
| `supabase/seed.sql` | Commerce fields: price, status, launch label, featured flag, sort order. Edit them live in `/admin/products`. |
| `public/products/`, `public/brand/`, `public/editorial/` | Product images, vector logos (`wordmark.svg`, `emblem.svg`, `lockup.svg`) and editorial images. |
| `src/app/(store)/` | Storefront routes. |
| `src/app/admin/` | Admin console, sign-in and server actions. |
| `src/lib/analytics/` | First-party tracker: page views, active time, scroll depth, clicks and commerce events. |
| `src/lib/personalization/` | Visitor profile (client) and the ranking engine (server). |
| `src/app/api/` | `track`, `waitlist` and `checkout` endpoints. |
| `src/proxy.ts` | Admin session refresh and real 404 responses for unknown product URLs. |

**Product status** controls the buy box:

- `live`: add to bag.
- `waitlist`: join the waitlist for a size, with the launch label shown.
- `sold_out`: join the waitlist for the restock.
- `archived`: hidden from the shop.

To sell out a single size, set `inventory` on the product row to, for example, `{"M": 0}`.

## Analytics

The tracker is first-party and cookie-light; there are no third-party scripts. It records:

- **Page views**, with active time (the tab is visible and the visitor isn't idle) and maximum scroll depth.
- **Clicks** on links and buttons. Add `data-track="name"` to give an element a stable label.
- **Commerce events**: image views, size selections, size-guide use, bag adds and removals, checkout starts, waitlist and list joins, and purchases.

Events are sent in batches every 10 seconds and when the page is hidden.

**Consent.** By default (`NEXT_PUBLIC_CONSENT_MODE=opt-out`), tracking runs unless the visitor declines in the cookie banner or their browser sends Global Privacy Control. Use `opt-in` if you serve the EU or UK.

## Personalization

Each browser keeps a small interest profile in local storage and a cookie. The profile builds from views, active time, sizes chosen, size-guide use, bag adds, waitlist joins and campaign tags, and it fades with a 14-day half-life. The server ranks products with:

```
score = 0.65 × affinity + 0.35 × Thompson-sampled click rate + merchandising
```

This applies to the home collection, the shop grid and "Complete the chapter" on product pages. Returning visitors also get a concierge note, such as "still in your bag" or "now available" for a piece they waitlisted. Impressions and clicks are logged per slot, so the bandit learns from real traffic. See `/admin/personalization`.

Ranked content always streams behind a fallback that shows the default order, so personalization never blocks the page or shifts the layout.

## Wiring Stripe (later)

The bag, server-side validation (`/api/checkout`), the `orders` table, the purchase metrics and the admin Orders page are already in place. What remains is in `src/lib/checkout.ts`:

1. Run `npm i stripe` and set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
2. Create a Checkout Session from the validated lines. Use `stripe_price_id` when it's set; otherwise use the product price. Pass `visitor_id` and the line items as metadata.
3. Add `src/app/api/stripe/webhook/route.ts`. On `checkout.session.completed`, insert into `orders` (status `paid`) with the service client and record a `purchase` event for the visitor. The funnel, revenue tiles and personalization will pick it up.

Until then, checkout shows an "opening soon" message with a list signup, and logs a `checkout_unavailable` event, so you can see the demand.

## Before launch

- [ ] **Prices** in `supabase/seed.sql` are placeholders ($185 and $265). Set the real prices in `/admin/products`.
- [ ] **Care and spec copy** in `src/content/products.ts` is drawn from Tech Pack v2 (Issue 1.1). Confirm the care instructions with the factory's care label.
- [ ] **Shipping and returns terms** on `/client-care` are deliberately left general. Add the real policy.
- [ ] **Privacy page**: add your legal entity, address and data-retention period, and have it reviewed for your markets.
- [ ] **Photography**: product images are crops from the tech pack renders (about 500 px wide). Replace the files in `public/products/` with real photography at 2000 px or more (same file names, or update `src/content/products.ts`).
- [ ] **Contact email**: set `NEXT_PUBLIC_CONTACT_EMAIL`.
- [ ] **Consent mode**: switch to `opt-in` if you sell to the EU or UK.
- [ ] Turn off public sign-ups in Supabase Auth.

## Scripts

```bash
npm run dev     # local development
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```
