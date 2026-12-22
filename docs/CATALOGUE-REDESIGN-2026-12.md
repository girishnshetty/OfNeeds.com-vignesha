# OfNeeds catalogue redesign and image update

Completed locally on 13 December 2026. Website: http://127.0.0.1:5174/. Full quotation form: http://127.0.0.1:5174/contact#detailed-quote.

## What changed

The website now follows the product-first browsing structure requested in the Corpkraft brief, with an original OfNeeds design. [The reference](https://www.corpkraft.com/) was reviewed on desktop, tablet and mobile, including its homepage, product directory, apparel category, individual product, quote popup and contact form. Review screenshots are retained under work/corpkraft-reference. No competitor code, banners, written copy, customer logos or contact details were added to OfNeeds.

The new interface uses a dark navy header and footer, blue promotional sections, alternating light-blue, cream and grey backgrounds, locally hosted Manrope/Inter fonts and consistent catalogue cards. The supplied dark OfNeeds badge replaces the navbar logo; the extra wordmark beside it has been removed.

The hero has three collection banners with previous/next, direct-selection, play/pause and touch handlers. Automatic rotation starts only when the visitor chooses Play; reduced-motion preferences are respected. At the user’s request, the apparel banner now shows illustrative models wearing a polo and jacket with OfNeeds branding on the wearer’s left chest.

Navigation has a top contact bar, search, a full quote link, shortlist count, category mega menus and a mobile menu. Product discovery has a category sidebar, search, verified-price budget filtering, sorting, pagination and a native mobile filter drawer. Brand, colour, size, material, customization and MOQ controls appear only when verified product data supports them.

Product pages retain real descriptions and package inclusions, add a gallery where genuine existing reference images are available, support zoom, preserve quantities in the shortlist, and provide a product-specific enquiry with its product name already included. Unknown prices, sizes, materials, MOQs and stock are not invented.

## Repeated imagery fixed

The main duplication came from apparel cards sharing the same T-shirt/jacket images, both welcome packages using one photo, and the second homepage shelf repeating the first shelf.

- All seven apparel category references now use different image content. Formal shirts, hoodies and uniforms have new OfNeeds styling images; polo, round-neck, jacket and cap references are distinct.
- Package 1 has its own four-item presentation: T-shirt, notebook, pen and welcome card. Package 2 separately presents its polo, executive notebook, pen and sipper bottle. These reflect the existing inclusion lists.
- The second homepage shelf now presents four different collections rather than repeating the same product grid. Category cards, occasion cards, hero banners and the welcome-kit feature use separate visual selections.
- A browser inspection found **34 distinct main-content images out of 34 displayed images** in the initial homepage state, excluding navigation, client logos and the footer logo. There were no repeated main-content image sources in that state.
- Automated checks compare image file hashes: all 10 product selections have distinct primary image content, and the seven apparel category images are distinct.

New generated images are labelled illustrative in the UI or accompanying image notes. They are styling/presentation references, not newly verified supplier models or actual customer photographs. Package specifications and branding remain subject to the quotation. Source files and the final generation prompt set are documented in ofneeds-image-prompts.json.

Responsive WebP and AVIF versions are served from content-hashed media URLs. Source PNGs remain in the project. A 640-pixel AVIF is approximately 15–24 KB for the new apparel photos and 19–20 KB for the kit presentations.

## Request a Quote fixed

Every primary Request a Quote action now opens the complete quotation form instead of the short popup. The form includes full name, company, work email, phone, product requirement, quantity, budget, delivery date, delivery city, branding requirements and additional instructions.

Selected products and their quantities carry into the form. The browser check selected Package 1 with quantity 50 and verified both its shortlist quantity and the form quantity remained 50. Kit-builder requirements also populate the detailed requirement, quantity, budget and delivery fields. The shortlist is compact on this page, and unnecessary introductory content is hidden on mobile so the fields are easier to reach.

The short WhatsApp popup remains a separate optional quick-enquiry action in the footer. Existing supplier/brand and other-enquiry journeys, the buyer workspace, gift-card pages and catalogue downloads remain available.

The current working contact channels are WhatsApp and the existing Tally form. WhatsApp briefs are explicitly prepared for review; they are not reported as submitted. The optional direct form receiver remains available through LEAD_WEBHOOK_URL and LEAD_WEBHOOK_TOKEN. Direct receipt is acknowledged only after the configured receiver accepts the request. No production receiver was configured or real enquiry sent in this task.

## SEO and measurement

Existing canonical URLs, sitemap paths, metadata, crawlable server-rendered content, organization/product schemas and security headers are retained. Three original planning guides were added for welcome kits, corporate apparel and bulk gifting briefs, with Article metadata and relevant internal links. The public sitemap now contains 374 routes.

Existing dedicated landing pages cover corporate apparel, corporate gifts, customized T-shirts, welcome kits, bulk gifting, uniforms and premium gifts. Existing offline campaign and keyword files remain drafts; no advertisements or budgets were activated.

Optional GA4, GTM and Google Ads conversion configuration is available. Tracking stays off without real IDs and visitor consent. GTM is the sole pipeline when a GTM ID is configured, preventing simultaneous direct tag duplication. Confirmed direct quote submissions are deduplicated separately from WhatsApp clicks, calls, prepared drafts and catalogue downloads. Contact details and enquiry text are excluded from event payloads, and measured page URLs exclude query strings. Sanitized UTM source/medium/campaign labels are retained only after measurement consent.

The verified supplier-brand registry is empty. The website therefore does not fabricate Puma/Adidas or other supplier partnerships. Existing OfNeeds client assets are retained, and brand references remain sourcing enquiries rather than availability guarantees.

## Validation

| Check | Result |
| --- | --- |
| Svelte/TypeScript | Zero errors and warnings |
| Production build | Passed |
| Unit tests | 43 passed |
| Route audit | 374 routes passed |
| Links and images | 375 internal links and 378 image URLs passed |
| Metadata | 374 unique titles and descriptions; JSON-LD on 374 pages |
| SEO audit | 40 profiles, 31 service pages, 67 visible FAQ checks and 16 social-image checks passed |
| Storefront regression | Eight collection pages, schema, search, budget context and kit handoff passed |
| Local receiver integration | Buyer/supplier/other journeys, duplicate suppression and invalid-form rejection passed |
| Responsive homepage geometry | No horizontal overflow at 360, 390, 768, 1024, 1440 and 1920 pixels |
| Browser checks | Menu keyboard focus, mobile menu/drawer, filters, package images, quantity handoff, prepared quote and product zoom verified |

Browser testing used synthetic local QA details and did not open/send its WhatsApp message. The temporary test selection was removed. Integration tests used a local mock receiver.

Lighthouse 13.8.0 was installed and attempted against the production preview using the installed Chrome 158 browser. The isolated headless browser repeatedly failed during GPU-process startup, ending the audit connection before a report was produced. Consequently **no valid Lighthouse score or performance-target claim is made for this build**. See ofneeds-performance-status.json. Existing older performance reports apply to their earlier builds, not this redesign. The audit runner is retained at work/audit-catalogue-performance.mjs for rerunning in a working local/CI browser environment.

## Main maintenance files

- Global visual layer: src/routes/catalogue.css. It extends the existing shared route styles.
- Homepage/navigation: src/routes/+page.svelte, Header.svelte, CatalogueHero.svelte and storefront-navigation.ts.
- Product discovery: ProductShelf.svelte, ProductCard.svelte, ApparelExplorer.svelte and the products routes.
- Image assignments: visuals.ts, catalogue-media.json, collection-media.json, hero-model-media.json and products.ts. Image preparation scripts are in scripts/prepare-*-media.mjs.
- Enquiries: QuoteTrigger.svelte, QuoteForm.svelte, QuoteShortlist.svelte, ProductEnquiry.svelte, KitBuilder.svelte and the contact routes.
- Measurement: analytics.ts, AnalyticsSettings.svelte, campaign.ts, layout.server.ts and .env.example.
- Original guides: planning-guides.json; added regression checks: analytics.test.mjs and visual-catalogue.test.mjs.

Before production launch, supply the approved lead receiver if direct custom-form delivery is wanted, configure real measurement IDs/container triggers if measurement is wanted, and add verified supplier/model records before publishing additional brand or specification claims. Real-environment Lighthouse measurements and production delivery verification remain outstanding. Nothing was deployed or committed.

## Updated previews

![Updated apparel images](../../outputs/ofneeds-apparel-images.jpg)

![Desktop homepage](../../outputs/ofneeds-catalogue-desktop.jpg)

![Mobile homepage](../../outputs/ofneeds-catalogue-mobile.jpg)
