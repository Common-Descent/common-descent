# How people can find Common Descent

15 December 2026 · Local implementation, prelaunch

**Lead with the label.** Common Descent makes contemporary menswear rooted in Indian textile traditions. Use the same description on the homepage, brand profiles and press materials. Keep “Chapter One” as the collection title. It has little meaning to someone who has never heard of the label.

## Demand and intent

The [keyword export](fashion-search.csv) contains 106 queries in each of two markets. I queried DataForSEO’s Google Ads search-volume endpoint through Firecrawl Alexandria, in English, excluding search partners. Location 2840 is the US and 2356 is India. The US is a planning assumption based on USD prices. India is a second research market because of the label’s design references. These markets imply no shipping promise.

| Query | US monthly average | India monthly average | Use |
| --- | ---: | ---: | --- |
| mens clothing | 201,000 | 18,100 | Category context. Broad retailer intent |
| streetwear brands | 74,000 | 3,600 | Brand discovery and editorial outreach |
| streetwear | 60,500 | 18,100 | Collection and silhouette language |
| menswear | 14,800 | 22,200 | Brand identity |
| indian fashion brands | 590 | 5,400 | Story and press context |
| indian streetwear brands | 260 | 3,600 | Explain the textile connection clearly |
| rugby shirt | 40,500 | 3,600 | Product type, fit and styling |
| madras shirt | 12,100 | 590 | Textile story. The rugby uses a Madras band |
| denim overshirt | 720 | 720 | Product page, layering and care |

Monthly averages cover December 2025 through November 2026. Blank values mean no reported metric. Google Ads rounds estimates and groups close variants. These are neither traffic forecasts nor a ranking of all fashion searches.

**Recent movement.** US searches for “menswear” totalled 47,700 in September–November versus 39,000 in June–August (+22%). India moved from 66,600 to 88,400 (+33%). “Indian streetwear brands” rose from 6,700 to 7,900 in India (+18%), while “streetwear brands” fell from 15,900 to 6,700. US “rugby shirt” grew from 109,700 to 208,500 (+90%). This is a seasonal comparison. A quarter of growth alone cannot establish a durable trend.

“Common descent” has a reported US average of 9,900, but clothing-qualified searches returned no volume estimates. A US search for “Common Descent” with menswear and clothing returned [unrelated merchandise](https://www.threadless.com/shop/@threadless/design/common-descent/mens/t-shirt/classic) and podcast results. Treat the generic number as ambiguous. Track branded searches that include fashion, clothing or menswear separately.

## What informed the storefront

- Firecrawl searches for “Indian heritage contemporary menswear fashion brands Indian luxury streetwear” in India and “menswear brands heritage streetwear workwear madras shirts” in the US led to [Farak](https://www.farak.co/) and [Original Madras Trading Company](https://www.omtcnyc.com/). Their title tags identify a category or a process. [Business of Fashion](https://www.businessoffashion.com/articles/global-markets/south-asian-menswear-steps-onto-the-global-stage-kartik-research-harago-rastah-found/) describes the wider interest in South Asian craft in contemporary menswear. Common Descent should substantiate its own methods before claiming artisan production, manufacturing origin or sustainability.
- [Kith](https://kith.com/) puts the campaign beside an immediate path to purchase. The local version moves from a full look to garment detail, sizing and a saved bag. [Baymard’s apparel research](https://baymard.com/research-articles/apparel-put-size-filter-near-top-and-expand-for-sidebar-filtering) supports making availability easy to find. Size selection and unavailable-size alerts live on the card as well as the product page.
- [Klaviyo](https://help.klaviyo.com/hc/en-us/articles/360050169412) recommends testing targeting and timing. [Google](https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials) cautions against obstructing content. Use separate entry points for new chapters, an individual piece and checkout opening. No entry popup or manufactured scarcity.
- The references do not publish comparable conversion rates. Measure unique signups by source, size selects to bag adds, and shares by device. Exclude repeat signups from acquisition counts. Test one change at a time on comparable traffic. A tap on a share control is not a confirmed social post.

## Search and answer engines

The initial audit found HTTP 404 at /robots.txt, /sitemap.xml and /llms.txt, missing canonical tags on /, /shop and /story, and a preorder offer on the waitlisted overshirt. All fixes are local.

| Surface | Role |
| --- | --- |
| / | Identity, campaign, organization and website |
| /story | What the name means, Indian textiles, the Madras check and repair |
| /shop | Collection and crawlable links to current items |
| /products/* | Product, breadcrumb, material, fit, care and styling |
| /client-care | Sizing, availability, releases and order status |
| /privacy | Data handling and preferences |

[Google Search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) supports visible, useful content and ordinary search fundamentals. [OpenAI’s crawler documentation](https://developers.openai.com/api/docs/bots) distinguishes retrieval from model training. The wildcard robots group permits public pages, including for OAI-SearchBot, and excludes admin and API routes. It does not opt out of training crawlers. [llms.txt](https://llmstxt.org/) is a proposed discovery aid. No file guarantees indexing, citation or ranking.

At launch, set the canonical HTTPS origin before building, verify indexability in Google Search Console and Bing Webmaster Tools, and submit the sitemap. Check the actual URLs in URL Inspection and the Rich Results Test. Product descriptions are present, but offer markup should wait until final prices and purchase availability are real. [Google’s product snippet requirements](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) also explain why Product alone does not qualify for a rich result. Add verified social profile URLs to the organization when known.
