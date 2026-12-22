# OfNeeds enterprise SEO implementation

Implemented 17 December 2026 in the existing SvelteKit application. The production deployment requires the owner's release and activation steps. [Baseline audit](SEO_AUDIT.md)

## Changes

| Concern | Implemented behavior | Main files |
| --- | --- | --- |
| Homepage and page metadata | The requested title, description and one visible H1 remain stable across the homepage carousel. Route metadata includes canonical, Open Graph, Twitter and robots directives. | `src/lib/components/CatalogueHero.svelte`, `src/lib/components/Seo.svelte`, `src/lib/data/seo-pages.json` |
| Keyword architecture | Mapped 191 terms to 41 canonical targets. The 26 requested commercial pages use the supplied target terms as primary keywords. Each record includes supporting keywords, intent, metadata and related links. | [Keyword master](SEO_KEYWORD_MASTER.csv), [page mapping](SEO_PAGE_MAPPING.csv), `src/lib/data/seo-keyword-targets.json` |
| Commercial landing URLs | The 26 requested landing URLs are the canonical destinations. Fourteen former landing URLs now redirect directly to their corresponding page and preserve campaign parameters. | `src/lib/data/seo-redirects.ts`, [page mapping](SEO_PAGE_MAPPING.csv) |
| Technical discovery | Sitemap index with Pages, Categories, Products, Brands, Blog and Catalogues leaves. Search and filter states get noindex. Valid product pagination remains indexable with its own canonical, while tagged visits consolidate to that page. | `src/lib/server/seo-sitemaps.ts`, `src/lib/seo-url.ts`, `src/hooks.server.ts` |
| Crawlers | Robots allows search crawlers, protects the crawl budget of private and transactional routes, and separates the AI training setting. The optional llms.txt carries a small directory of public pages. | `src/routes/robots.txt/+server.ts`, `src/routes/llms.txt/+server.ts`, `.env.example` |
| Local search | Verifiable locality and sales contacts remain visible. A complete owner-provided street address and postcode enable the contact-page LocalBusiness entity. Optional hours, maps and Google Business Profile are reflected only when configured. | `src/lib/server/local-seo.ts`, `src/routes/contact/+page.svelte`, [local checklist](LOCAL_SEO_CHECKLIST.md) |
| Product pages | Added optional model, GSM, size chart and catalogue source support and readable bulk-order FAQs. Product and Offer assertions remain limited to verified items. Added responsive AVIF when present. | `src/lib/data/product-types.ts`, product detail component and shared landing intro |
| Catalogue library | Approved Drive files with substantial original descriptions can enter the catalogue sitemap. Existing archive pages remain accessible with noindex. Empty or inaccessible files are excluded and reported in protected sync status. Duplicate checksums are reported and use a single eligible page. MRP is distinguished from corporate quote pricing. PDF reader code and documents load on demand. | `src/lib/server/drive-catalogues.ts`, `src/lib/server/catalogue-library.ts`, catalogue routes |
| Content and answers | Published the budget planning and 2027 New Year guides. Added descriptive photos where available, dates, OfNeeds authorship, Article and BlogPosting markup, relevant product and commercial links, quote access and a comparison table. Added links back to buyer guides from their service pages. | `src/lib/data/planning-guides.json`, Insights and landing routes, [25-topic publishing plan](SEO_CONTENT_PLAN.md) |
| Success tracking | Consent-gated events distinguish confirmed quote or other contact receipts from clicks, previews and product enquiry starts. A receipt is deduplicated in the current visit and tab session. Existing GTM/direct Ads pathways remain available. | `src/lib/analytics.ts`, `QuoteForm.svelte`, catalogue and product actions, [measurement setup](SEARCH_CONSOLE_SETUP.md) |

The public competitor analysis found recurring links between broad commercial pages and checklists, detailed product information, occasion and budget buying paths, and clear quote entry points. Those patterns informed the added buyer guides, catalogue links and procurement scope. [Public evidence and complete competitor observations](SEO_AUDIT.md)

On 19 December 2026 the live OfNeeds sitemap still listed 39 locations. The homepage still served the title “Corporate Gifting Company in Bangalore | OfNeeds.” The production deployment and public indexing checks remain separate release steps. [Public homepage](https://www.ofneeds.com/) · [Public sitemap](https://www.ofneeds.com/sitemap.xml)

## Homepage performance follow-up

- Moved the full buyer-guide data to `src/lib/data/articles.ts` so the homepage can show apparel brands without loading the articles.
- Added 640-pixel AVIF and WebP hero candidates and aligned the mobile source size with the rendered image width.
- Let the browser defer the layout and paint of offscreen homepage sections with `content-visibility: auto`, while keeping their content and links in server-rendered HTML.

The same local mobile Lighthouse audit improved from 73 to 75, with LCP improving from 2.31 to 2.09 seconds. Blocking time remains the main constraint on the 90-point performance target. [Performance evidence](SEO_TEST_RESULTS.md#homepage-follow-up-on-19-december-2026)

## Managing the system

Edit metadata and FAQ content in `src/lib/data/seo-pages.json`, shared page defaults in `seo-pages.ts`, targeting in `seo-keyword-targets.json` and buying guides in `planning-guides.json`. The profile supports optional `index`, `sitemap` and `socialImage`. A route rename belongs in its content registry and requires a matching permanent redirect. Canonicals follow the published route, with the valid product pagination suffix. Regenerate the CSVs with `node scripts/export-enterprise-seo.mjs`. Product specs and catalogue marketing fields are maintained in the product registry and approved Drive file metadata. The Buyer Workspace is not used for SEO administration.

AI training defaults to disallowed for the listed agents, with an explicit `SEO_AI_TRAINING=allow` option. Search discovery remains available. The catalogue policy uses a 75-character minimum for an owner-supplied summary, publishing permissions and duplicate detection as eligibility checks. Editorial quality still needs review. [Catalogue configuration](docs/CATALOGUE-LIBRARY.md)

## Before public release

- Reconcile the live and repository kit prices, then smoke test the approved public release.
- Configure the production lead receiver and dedicated Drive folder if live catalogue sync is required. Verify one approved document through reading, download and quote submission.
- Add verified address, hours, Google profile and Maps details when supplied. Verify key events in the chosen analytics account and submit the sitemap in the owner's Search Console and Bing properties.
- Verify representative deployed pages with Google Rich Results Test and Schema.org Validator and use production field data for Core Web Vitals. Rankings and indexing can only be measured after release.

[Executed checks and performance evidence](SEO_TEST_RESULTS.md) · [90-day roadmap](SEO_90_DAY_ROADMAP.md)
