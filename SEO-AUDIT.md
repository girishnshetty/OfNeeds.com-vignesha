# OfNeeds SEO audit

Audit date: 14 December 2026. Scope: the existing local repository and production-build preview, plus accessible public competitor pages. Changes are local; this task does not publish them to ofneeds.com.

## Existing foundation

The project uses Svelte 5, SvelteKit 2, TypeScript, Vite 8 and the Amplify adapter. Public pages are server rendered, with client hydration for filters, carousels and enquiry tools. A framework migration is unnecessary. Dependencies remain unchanged. npm commands were used with the existing package lock in this environment.

Existing strengths retained: real anchor navigation, one shared SEO component, production-domain canonicals, descriptive landing pages, responsive AVIF/WebP assets, local variable fonts, lazy image loading, genuine supplied testimonials, an enquiry shortlist, private lead receipts, consent-gated measurement, and real 404 responses. The gift-card catalogue has hundreds of distinct, existing brand pages; these were retained, not recreated.

## Findings and disposition

| Priority | Finding | Action / status |
|---|---|---|
| High | Staging and localhost emitted indexable robots directives | Fixed: non-production hosts and development use both HTML noindex and X-Robots-Tag. Explicit preview environment wins. |
| High | Apex/HTTP production requests lacked application canonical redirects | Fixed: permanent 301 to HTTPS www; host protection avoids redirecting preview hosts. Verify CDN forwarding and effective redirects after deployment. |
| High | Welcome kits and joining kits had overlapping canonical landing pages | Fixed: one employee welcome-kit page; joining/new joinee/onboarding aliases redirect 301. Internal article link updated; duplicate excluded from sitemap. |
| High | Requested product URL variants returned 404 | Fixed: 21 permanent alias mappings to established pages, preserving existing valuable URLs. |
| Medium | Product and article metadata lived outside the central profile registry | Fixed: registry includes product selections, packages, articles and product hub, alongside existing landing and gift-card profiles. |
| Medium | Meta keywords were rendered | Removed. Keyword targets remain editorial planning data only. |
| Medium | Home search message did not describe the full business | Updated initial H1, description, title, meta description and calls to action. Existing brand slogan retained as the eyebrow. |
| Medium | Generic product selections used Product markup without individual commercial detail | Changed enquiry selections to Service. Existing priced welcome packages retain Product/Offer, with no invented stock or reviews. |
| Medium | Product detail pages lacked model-specific buying guidance | Added distinct guidance for all eight featured selections. Corrected polo name matching in collection grids. No specifications or MOQ fabricated. |
| Medium | Hoodies/round-neck collections showed a different garment as an available selection | Removed mismatched product links; sourcing guides remain available. |
| Medium | Several responsive picture sources omitted their own sizes | Fixed AVIF source sizes to match the displayed image slots. Narrow client marks now declare their actual smaller slot. |
| Medium | Visible image notes and an inactive form tab had marginal contrast; carousel names differed from visible labels | Contrast increased and redundant carousel aria-label overrides removed. |
| Medium | Long homepage requires substantial layout work | Kept all text and links in server HTML. Added preload for the two fonts used above the fold; larger CSS/layout work remains a measured follow-up. |
| Medium | Cache policy covered media only | Added hashed client/gift-card logo policies and bounded caching for fonts. Actual CDN headers require deployment verification. |
| Medium | Analytics used internal event names, with no standard successful-lead event | Added standard generate_lead and requested event names while retaining the existing quote_submitted compatibility event. Receipt-based deduplication and consent remain. |
| Low | Bing verification token was unsupported | Added environment-backed verification; no account token invented. |
| Low | Insights had only three planning guides | Added two substantial guides, one with an accessible comparison table; prepared a 20-topic roadmap instead of mass-publishing repetitive pages. |
| Open | Complete business address, verified Maps/Google Business Profile URL, and locality delivery coverage not supplied | Only confirmed Nagarabhavi/Bengaluru location used. No coordinates, street, postcode or LocalBusiness listing fabricated. |
| Open | Search Console, GA4, Bing, Ads and real-user data are not connected | Configuration and setup instructions prepared. No traffic, rankings or conversions invented. |
| Open | Authentic completed-project case studies lack supporting records | Existing customer material retained. No new case studies, testimonials or certifications fabricated. |

## Validation coverage

The new read-only crawl checks every sitemap URL for initial HTML headings, unique metadata, canonical/social tags, JSON-LD parsing, image dimensions and alt attributes, real status codes, inbound links, fragments and image availability. It also verifies query canonicalization, trailing-slash behavior, preview noindex and the new aliases. See [machine-readable results](docs/seo-validation.json) and [every page’s metadata](docs/seo-metadata.csv).

The production-build crawl passed for **377 pages**, **1,086 internal link/fragment targets**, **411 image sources**, and **21 new permanent aliases**. These are technical validation counts, not organic performance metrics. JSON-LD was checked for parsing, type consistency and visible-content alignment; Google’s hosted rich-result and schema validators remain deployment checks.

## Public competitor review

Qualitative review only; no paid keyword tool, search volumes, difficulty scores, backlink database or ranking history was available. Observations do not validate competitors’ business claims.

| Public source | Observed structure | Opportunity for OfNeeds |
|---|---|---|
| [OffiStore brand store](https://offistore.in/brand-store/) | Alphabetical brand discovery and catalogue links | Keep brand sourcing easy to browse; publish specific models only when confirmed. |
| [PrintStop](https://www.printstop.co.in/) and [sitemap](https://www.printstop.co.in/sitemap.html) | Product-level categories, joining-kit choices and procurement workflows | Link actual products to useful buying guidance and a consolidated enquiry. |
| [BrandSTIK themes](https://www.brandstik.com/theme) and [work](https://www.brandstik.com/our-work) | Product, occasion and client-project discovery | Use OfNeeds’ category/occasion architecture; add original case studies when evidence is supplied. |
| [Consortium Gifts](https://consortiumgifts.com/) | Separate product categories, employee kits and service navigation | Keep commercial intent clear and related products crawlable. |
| [G Square Gifts](https://gsquaregifts.com/) | Bangalore context, programme categories and guides | Make OfNeeds’ Nagarabhavi location and quotation process explicit without locality doorway pages. |
| [Corporate Essentials public listing](https://www.indiamart.com/corporateessentialsinc/corporate-gifts.html) | Welcome kits, polos and recognition products | Provide clearer specification and artwork approval questions. Its independent site could not be accessed. |
| [Corpkraft](https://corpkraft.com/) | Not accessible through the research tool during this review | No unverifiable competitive conclusions drawn. |

Research references: [Google ecommerce URL guidance](https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), and [merchant structured data](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing). The implementation supports crawlability and accurate buyer information; rankings and AI citations are not guaranteed.
