# Common Descent launch review · 15 December 2026

Scope is the email-only collection preview. These pages are drafts pending the operator’s details and review in the intended markets.

## Design evidence and decisions

- [Shopify Dawn footer](https://github.com/Shopify/dawn/blob/main/sections/footer.liquid) pairs list collection with store policy links. Visitors can reach contact, terms, shipping and returns, privacy and cookie controls from every storefront footer. [Shopify policy guidance](https://help.shopify.com/en/manual/checkout-settings/refund-privacy-tos) informs the policy list.
- [Nike’s launch guidance](https://www.nike.com/help/a/launch-tips/app) uses item-level notifications. [Kith’s membership experience](https://kith.com/pages/kith-app) includes early access. Our preview offers email alerts only. It makes no priority, reservation, scarcity or launch date promises.
- [Shopify Dawn variant picker](https://github.com/Shopify/dawn/blob/main/snippets/product-variant-picker.liquid) and [Shopify inventory history](https://help.shopify.com/en/manual/products/inventory/adjusting-inventory/adjustment-history) informed the size controls and stock records. The dashboard records before and after counts, actor and time. One pooled count per size fits this preview.
- Measure unique active signups per piece and size separately from general subscriptions. Use consented sessions to evaluate alert form completion within the consenting population. Raw signups include repeat visitors across lists. There is no measured conversion lift yet.

## Before a public preview

1. Confirm the legal operator, country and state, business and mailing addresses, target markets, age policy and monitored contact inbox. Update /terms, /privacy and /client-care. Determine local disclosure, notice at collection, data subject request, complaint handling and accessibility requirements. Check applicability of the [California privacy rules](https://oag.ca.gov/privacy/ccpa) and other market laws with counsel.
2. Map hosting, database and email processing regions, agreements, transfers, security logs, backups and staff exports. Approve and implement deletion periods and a documented rights request workflow. Analytics is opt-in. Recheck new tags and consent behavior against [ICO cookie guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/). Verify the preference controls with keyboard and screen reader users.
3. Configure a verified sender and a stable signing secret. Rotate any credentials shared in chat before use. Check subscription proof and confirm whether an address verification step is needed. Current receipts acknowledge signup and do not verify ownership. Test duplicate signups, suppression and unsubscribe in staging. Keep exports restricted. Refresh the audience against current opt-outs before every send.
4. Before US commercial email, include accurate sender information, truthful subject, required advertising disclosure, valid physical postal address and working opt-out. Keep opt-out working for at least 30 days after sending and act within 10 business days. See the [FTC guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business). No launch campaign is sent by publishing a piece.
5. Apply the migrations once in a test Supabase project, check authenticated staff permissions, anonymous media access and backups, and disable public staff registration. Review upload and hosting size limits. Server-side resizing happens after upload. A host may impose a smaller limit than local development. Check distributed abuse controls before enabling public mail.
6. Verify image rights, sample specifications and all provenance claims. Replace renderings with approved original product photos. Check canonical URLs after the domain is set.

## Before accepting orders

Publish actual pricing and currency, taxes and duties, destinations, delivery charges and timelines, order confirmation and cancellation, returns and exchanges, defective goods remedies, refund timing and costs, and applicable business disclosures. Review [Shopify consumer protection guidance](https://help.shopify.com/en/manual/compliance/legal/consumer-protection). Revise privacy for payment and fulfilment providers and implement order-based stock movements before enabling checkout.
