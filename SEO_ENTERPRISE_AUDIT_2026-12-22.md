# OfNeeds enterprise SEO audit and implementation

22 December 2026

The local update preserves all 379 URLs from the prior sitemap and adds two original buying guides. The latest crawl resolved all 381 sitemap pages with distinct titles and descriptions, zero broken links or orphan pages, and valid server-rendered JSON-LD. Use the [local OfNeeds site](http://127.0.0.1:5175/) to review the changes.

The public search snapshot available for [www.ofneeds.com](https://www.ofneeds.com/) showed the earlier single-page design. The public robots and sitemap endpoints could not be independently verified during this audit. The measured improvements below apply to the local code and production build. Search Console is needed to reconcile the current deployed inventory and confirm actual indexed URLs, traffic, and ranking changes.

## Audit and changes

| Area | Existing implementation and finding | Change and evidence |
| --- | --- | --- |
| Titles, headings and canonical signals | The shared SEO registry supplies server-rendered titles, descriptions and canonicals. Commercial pages have separate search intents, and 26 preferred routes have tested canonical URLs. | Preserved the existing titles, descriptions and landing URLs. Checked one H1 per sitemap page, production canonical tags, and social metadata. Two new articles have their own entries and metadata. |
| Crawl policy and internal links | The automated sitemap is split into six groups. Product pagination uses self-canonicals, and filters and local previews have noindex rules. | Confirmed all 379 original URLs still appear in the sitemap. All 27 permanent aliases passed. The crawl found 1,108 internal link destinations, up from 1,104. The new guides link to relevant commercial pages, products and the enquiry form. |
| Catalogue search and discovery | Search used hydrated filters. A Drive catalogue could be in the sitemap without an HTML link in the first 12 cards. Approved Drive files could share the same meta description. | The catalogue accepts a shareable GET search and renders results in the initial HTML. A published index renders links beyond the first 12 entries. Filtered URLs remain excluded from indexing and canonicalize to the main catalogue. Shared descriptions gain the catalogue title, and each Drive document has a JSON-LD identifier linked to its web page. |
| PDF access | Reviewed public catalogue records have HTML titles, descriptions and category tags. Private files and archive-only detail pages have separate publication rules. PDFs load on demand. | The PDF preview is now a real link with an enhanced reader when JavaScript is available. The reviewed HTML detail remains the discoverable record. PDF document routes keep their indexing policy. Search uses the reviewed title, description, category and keywords. Full-text PDF indexing and OCR remain separate options. |
| Product and category content | Product selection pages already show distinct descriptions and image ALT text, enquiry options, related selections, FAQs and specifications where supplied. Most items are sourced to a quote. | Added criteria for sourcing branded power banks and corporate headphones to the existing technology page. The reusable gifting guide links back to relevant products. Verified package prices remain ₹599 and ₹1,099. Existing budget pages remain planning pages. A new ₹300 price landing page needs verified products within that ceiling. |
| Bengaluru coverage | Nagarabhavi is the confirmed business base. The Bengaluru page already served the local search intent. | Added delivery guidance for Peenya, Yeshwanthpur, Whitefield, Electronic City, Manyata Tech Park, Hebbal, Koramangala, Indiranagar, Marathahalli and Rajajinagar. The places appear in useful buying copy and delivery planning guidance. One Bengaluru landing page serves this intent. |
| Structured data | Organization, WebSite, BreadcrumbList, FAQ, Article and qualifying Product/Offer markup already exist. LocalBusiness depends on verified address settings. | The crawl parsed 2,575 schema nodes. Verified Article and BlogPosting dates and authors, social images, and catalogue document identity. Generic sourcing selections remain enquiries. A full verified address and production rich-result checks are still needed. [Google product snippet requirements](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) |
| Answer engines and evidence | Crawl rules already distinguish search retrieval and training crawlers. The site has FAQs, buying guides and existing approved client feedback. | Published practical answers and checklists for two buyer questions. Kept the material available in HTML. New case studies require permission, attributable facts, and approved imagery or quotes. [Google guidance on generative search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| Measurement | Search Console and Bing verification hooks, consent-gated GA4 or GTM, and events for enquiries, downloads, phone, email and WhatsApp were already present. | Added a quote-start event on catalogue detail with a catalogue identifier. The existing receipt event still measures confirmed first-party leads. Production account verification and live event delivery require the owner’s account access. [Tracking setup](SEARCH_CONSOLE_SETUP.md) |

## Keyword coverage

The [keyword register](SEO_KEYWORD_MASTER.csv) contains all **220 managed terms**. The [43-page mapping](SEO_PAGE_MAPPING.csv) lists canonical destinations, metadata, intent, and related links. The export now detects when a normalized keyword maps to two canonical destinations.

The 29 additions cover India-wide corporate gifting suppliers, bulk and customized gifting, logo T-shirts and branded polos, new-employee joining kits, work anniversaries, diaries and notebooks, sipper bottles, trophies and awards, branded power banks, headphones, conference gifts, sustainable merchandise and local Bengaluru phrases. Existing seasonal terms for Diwali, New Year, Christmas, Women’s Day and corporate anniversaries retain their destinations.

Two new groups target practical research before the buyer requests a quote.

- [Multi-office corporate gift delivery in Bengaluru](http://127.0.0.1:5175/insights/corporate-gift-delivery-bengaluru) covers technology parks, office and venue handovers, pack lists and location-by-location quotes.
- [How to choose sustainable corporate gifts](http://127.0.0.1:5175/insights/check-sustainable-corporate-gifts) covers repeated use, material evidence, branding, packing and comparable briefs.

The additional terms were selected from visible search results, competitor coverage and OfNeeds’ services. Search volume, keyword difficulty and conversion lift remain unmeasured.

## Competitor findings

| Competitor | Visible search and buying strategy | OfNeeds opportunity |
| --- | --- | --- |
| [OffiNeeds](https://www.offineeds.com/corporate-gifts) | Corporate gifting coverage plus a dedicated [onboarding programme](https://www.offineeds.com/kitup), editorial guidance and recipient-choice products. | Link OfNeeds’ existing kits to original buyer checklists and verified customer stories. |
| [PrintStop](https://www.printstop.co.in/corporate-branded-merchandise-promotional-items/categories/) | Broad merchandise category pages, customization, and multi-location ordering guidance. | Make brandable areas and proof approval easy to compare. Collect real model-specific quantities and lead-time ranges from suppliers. |
| [Consortium Gifts](https://consortiumgifts.com/corporate-gifting-company-in-india/) | Strong corporate gifting, premium, seasonal and employee gifting pages, plus brand collaborations. | Publish approved supplier collaborations or customer examples that show how the gifting job was delivered. |
| [Corporate Gifting India](https://corporategiftingindia.co/) | Product discovery organized by category, brand, specification and per-item price. | Improve OfNeeds’ catalogue search now. Add verified prices and specifications to individual selections as those facts become available. |
| [IGP for Business](https://www.igp.com/corporate-gifts) | Broad employee and client occasion coverage with product-led gifting collections. | Focus OfNeeds’ enquiry pages on procurement details such as lead time, recipient counts, artwork and delivery. |
| [Customprintz](https://www.customprintz.in/corporate-gifting) | Bengaluru-focused apparel and merchandise copy, project examples and production FAQs. | Strengthen local proof through approved photos, branding methods and delivery locations on the existing Bengaluru page and guides. |

This is a public content and site-structure comparison. Competitor backlink profiles and search positions were outside the available account data. Visible supplier collaborations, partner sites and customer stories supply outreach ideas for OfNeeds.

## Performance and regression results

Lighthouse 13.9.1 and Chromium 159 measured the same local production-preview URL using mobile simulated throttling and the desktop preset. Each column shows one lab run. The homepage now preloads the responsive AVIF hero, and offscreen client-logo cards can defer layout. Network checks saw one initial hero image request in each run.

| Homepage result | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| Performance | 74 | 75 | 100 | 100 |
| SEO on the protected preview | 69 | 69 | 69 | 69 |
| Largest Contentful Paint | 2.08 s | 2.16 s | 0.53 s | 0.55 s |
| Total Blocking Time | 1,335 ms | 1,232 ms | 61 ms | 12 ms |
| Cumulative Layout Shift | 0 | 0 | <0.001 | <0.001 |

The protected preview’s only failing scored SEO audit was crawlability because localhost serves noindex. The updated build scored **100 in Lighthouse SEO** when a separate loopback-only test ran the application’s production-host indexing policy. Mobile LCP stayed below 2.5 seconds, with a slightly slower measured result after the change. Mobile performance is still below 90. INP needs real-user data, and Total Blocking Time is a lab metric. [Core Web Vitals thresholds](https://web.dev/articles/vitals)

The production build, Svelte diagnostics, 54 unit tests, commercial SEO audit, production indexing tests, sitemap crawl, and storefront smoke tests passed. A mocked Drive integration verified SSR search, direct PDF previews, duplicate description handling, exclusion of private files, and HTML links to published items beyond the first 12 cards. The [crawl summary](docs/seo-validation.json) contains the sitemap counts.

Browser checks covered the homepage, Bengaluru landing page, both new articles, the catalogue and the polo product page at 390, 768 and 1,440 pixels. All six pages fit their viewports with a single H1. The catalogue search submitted a shareable URL, the Bengaluru guide opened the contact page, and the homepage carousel completed its three-slide loop.

## Follow-up implementation

The second pass used the same 381 canonical pages and 220 keyword targets. The [updated crawl](docs/seo-validation.json) traces server-rendered links from the homepage and confirms that all 381 sitemap pages are reachable. A page linking to itself or a disconnected group of pages now fails the crawl. The audit also checks for duplicate title, description, robots and core social tags within each page.

The PDF reader can search a document’s text on demand and jump between matching pages. Chrome checks with a three-page synthetic Drive PDF verified case-insensitive matching, next and previous results, no-match feedback, and on-demand loading. Search-engine discovery still uses the reviewed HTML catalogue pages. Scanned image-only PDFs require OCR to support text search.

The SEO export can suggest a URL slug for a new guide using `node scripts/export-enterprise-seo.mjs --suggest-insight-slug "A buyer guide to gift packaging"`. It rejects a slug already in use. Existing URLs and exported mappings are preserved. [Google URL structure guidance](https://developers.google.com/search/docs/crawling-indexing/url-structure)

The adaptive favicon was losslessly re-encoded from 55,148 to 46,629 bytes with identical decoded pixels, and offscreen footer layout can be deferred. Chrome confirmed that the logo still renders on a transparent canvas and the homepage fits at 390, 768 and 1,440 pixels. The follow-up checkpoint is in `.tmp/seo-followup-20261222-165952/`.

| Follow-up homepage result | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| Performance | 75 | 78 | 100 | 100 |
| SEO on the protected preview | 69 | 69 | 69 | 69 |
| Largest Contentful Paint | 2.16 s | 2.07 s | 0.55 s | 0.58 s |
| Total Blocking Time | 1,232 ms | 900 ms | 12 ms | 59 ms |
| Cumulative Layout Shift | 0 | 0 | <0.001 | <0.001 |

Each column is one Lighthouse lab run with the same Chromium and preview settings as before. The separate loopback test with the production hostname policy again scored 100 for Lighthouse SEO. The mobile performance score remains below 90, and production field INP remains unmeasured. Production SSR, Drive catalogue integration and the updated sitemap crawl passed again.

## Off-page strategy and 30/60/90-day roadmap

| By day | Action | What to measure |
| --- | --- | --- |
| 30 | Compare the deployed URL inventory with the local sitemap before rollout. Verify Google Search Console and Bing, submit the sitemap, check the canonical host, confirm the eligible Google Business Profile for Nagarabhavi, and test GA4 or GTM with a consented test receipt. Establish a baseline for branded versus non-branded queries and qualified enquiries by page. | Indexed canonical URLs, crawl errors, non-branded clicks, organic enquiry submissions, WhatsApp starts and catalogue downloads. [Google Business Profile guidelines](https://support.google.com/business/answer/3038177) |
| 60 | Publish customer-approved onboarding and apparel case studies. Add verified product specs, lead-time ranges, minimums and all-in price examples. Extend the content plan with an employee recognition checklist and an event merchandise guide. Seek relevant supplier and customer references, and consider membership in the Bangalore Chamber of Industry and Commerce where eligible. | Referrals and qualified enquiries from relevant partners, case-study visits and enquiries from the two new guides. [BCIC membership](https://www.bcic.in/membership/become-member) |
| 90 | Use search queries and lead outcomes to refine pages with impressions and weak click-through. Expand seasonal articles on a genuine buying calendar and offer an original checklist to relevant HR or procurement publications. Validate mobile field Core Web Vitals and prioritize the work that reduces layout and scripting time. | Search and lead change by landing page, referring sites, and the 75th-percentile mobile LCP, INP and CLS. |

The pre-edit checkpoint includes the original Git revision and a binary-ready working tree patch under `.tmp/seo-checkpoint-20261222-163514/`. This release is local. Deployment, public index validation, real Drive content approval, verified testimonials, and off-page outreach remain owner-controlled.
