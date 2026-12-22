# Storefront implementation and launch notes

Updated 12 December 2026. The supplied brief ends at “Use keywords”; this implementation addresses the supplied audit, design, homepage, categories, product discovery, SEO and SEM preparation requirements.

## Architecture and preservation

Svelte 5, SvelteKit 2, TypeScript, Vite 8, Tailwind 4 and the existing Amplify adapter are retained. The project remains server-rendered with client-side navigation. Existing products, prices, source catalogues, gift-card records, testimonials, contact numbers, redirects and canonical domain are retained. The buyer workspace remains accessible from the footer. Lead validation, upstream HTTPS rules, rate limiting, duplicate suppression and streamed request-size checks are unchanged.

## Design and discovery

- Navy, white and warm neutral surfaces; shared responsive typography, cards, buttons and spacing in premium.css.
- Header search, a keyboard-accessible native-details category mega-menu, mobile menu and fixed mobile contact actions.
- Homepage includes the requested category, apparel, product, kit, premium gifting, branded apparel, customization, occasion, budget, benefits, process, customer proof, FAQ and quote sections. Related topics share compact sections rather than separate oversized banners.
- The previous empty budget journey now opens a contextual enquiry. Direct product-list budget URLs retain truthful price filtering and provide a budget-aware sourcing CTA when no package matches.
- Categories are defined in collections.ts. Existing URLs are reused; eight missing collection routes were added. Category pages expose relevant existing product families before long-form guidance. Where a specific model is not in the data, the page offers a sourcing brief and catalogue link instead of inventing a listing.
- Product pages include accessible larger-image/zoom dialogs, optional real galleries, factual specification rows, quote quantities, WhatsApp enquiries, related products and browser-tab recently viewed selections. Larger images load only when the viewer opens.
- Brand, colour, size, fabric, customization and minimum-order filters activate only when verified data exists. No empty filter options are invented.

## Branding and imagery limits

The user-approved light logo remains in the header; the supplied dark logo remains in the footer. Organization schema now references the actual header logo. Existing responsive photographs, catalogue references and illustrative images are retained with descriptive labels. The verified apparel brand registry is empty: the homepage presents a branded-apparel sourcing invitation, without naming unverified suppliers as stocked collections. Provide owner-approved brand/model records and product-specific photographs to publish individual branded collections or multi-image model galleries.

## Enquiries

The quick form asks for name, phone/WhatsApp number and requirement. The physical-product shortlist and category, budget, brand or gift-card query context are included in its prepared message. Changing a shortlist invalidates an older prepared message. Customers must open WhatsApp and send the message themselves. The online Tally form is directly available as an alternative. The full existing quotation and supplier/other form is retained in an expandable contact section. No lead channel has been silently replaced or reported as connected.

## SEO

Existing metadata, canonicals, social tags, service and organization markup, crawlable links, sitemap, robots rules and redirects are preserved. Eight collection profiles add distinct titles, descriptions, service/collection information and visible matching FAQs. Homepage FAQ markup matches the visible content. Product-list ItemList and product-detail Product markup use actual selections. Offers are emitted only for the two verified package prices; no stock or aggregate reviews are invented. Query parameters use clean canonical URLs. The organization address remains the supplied Bengaluru locality, without an invented street address or opening hours. Structured data does not guarantee eligibility for enhanced search appearances.

The sitemap contains 371 public URLs after this change. Core SEO audit coverage is 40 existing profiles plus dedicated regression coverage for eight new collection routes. The supplied 20 keyword themes are mapped in marketing/seo-keyword-map-2026-12.csv.

## SEM and optional measurement

Six additional draft ad groups have relevant landing pages, three headlines each and two descriptions each, with campaign URL parameters. They are paused, have no budget and are provided for review, not automatic account import. Existing paused campaign assets remain available. Headlines were checked against 30 characters and descriptions against 90 characters.

The optional PUBLIC_GOOGLE_TAG_ID environment variable accepts a GA4 measurement ID. It is blank by default. No external analytics script loads before an affirmative visitor choice. Ads storage, user-data and personalization consent remain denied. Analytics events forward only bounded product/category identifiers and counts, with query-free page locations; enquiry text, names, numbers and emails are excluded by the application. Visitors can change their choice from the footer. Disable GA4 enhanced form interactions and outbound-click URL collection in the property; configure only the listed application events to avoid recording enquiry-link query content through additional account-level measurement.

Use quote_submitted as a primary lead event only for a configured receiver’s confirmed acceptance. quick_enquiry_prepared, whatsapp_clicked, phone_clicked and quote_started are supporting interactions, not proof of a received or qualified lead. Tally confirmation and actual WhatsApp receipt require their own verified attribution. Do not treat clicks as completed leads.

Before enabling campaigns: deploy the reviewed project, validate public landing URLs and HTTPS/domain redirects, connect the real analytics property if desired, verify production receipt with an approved enquiry, decide location targeting and daily budget, review exact/phrase keywords and negatives, and import the reviewed ads in paused status. Launch only after those account-specific choices are made. No ad account was accessed and no spending was initiated.

## Validation

- Svelte/TypeScript checks: 0 errors, 0 warnings.
- Existing unit tests: 38 passed.
- Production Amplify build: passed.
- Site smoke crawl: 371 public routes, 372 internal link paths, 356 images and 371 unique title/description pairs passed.
- Existing SEO audit: 40 profiles, 31 service profiles, 67 visible FAQ answers, 16 social images, 104 paused keywords and 17 existing paused ads passed.
- Added storefront regression: eight new collections, unique IDs, factual product offers, server-rendered search, budget context, quick-enquiry wording and response headers passed.
- Local receiver integration: buyer/supplier/other delivery, duplicate suppression and invalid-form rejection passed; no production receiver used.
- Browser QA: search, desktop/mobile mega-menu, zoom, shortlist quantity, quick-brief handoff, product-to-product navigation and recently viewed selections passed. No message was sent. Widths 320, 390, 768 and 1440px showed no horizontal overflow. At the same 390px viewport, the homepage measured about 15,247px tall versus the previous 25,270px (roughly 40% shorter).

These are local lab and functional checks, not production Core Web Vitals, a load test or a penetration test. Measure real-user performance after deployment. Responsive assets, image dimensions, lazy loading, conditional zoom-image loading and reduced-motion support are retained; no heavy carousel or animation library was added.

## Sources used for implementation decisions

- https://svelte.dev/docs/kit/$app-navigation — client navigation lifecycle.
- https://developers.google.com/search/docs/appearance/structured-data/product-snippet — accurate product information and offer requirements.
- https://support.google.com/google-ads/answer/6238826?hl=en — relevant landing pages and simple navigation.
