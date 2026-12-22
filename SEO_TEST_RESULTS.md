# OfNeeds SEO test results

Verified on 17 December 2026 against the local production build. The preview serves the complete pages with `noindex` and uses `https://www.ofneeds.com` for canonical URLs. [Local preview](http://127.0.0.1:5174/)

| Check | Observed result |
| --- | --- |
| Production build and Svelte validation | The Vite build produced its SSR output and Amplify deployment manifest. Svelte reported zero errors and zero warnings. |
| Full sitemap and link crawl | All 379 indexable URLs resolved. The crawl found 379 unique titles, 379 unique descriptions, 1,104 internal targets, 406 image sources, 2,565 structured-data nodes and 27 permanent aliases, with zero failures. |
| Core commercial SEO | Passed checks on 40 pages, including 31 service pages, 93 visible FAQ entries and 16 social images. |
| Production route policy | Passed raw SSR, sitemap index and six sitemap groups, canonical domain redirects, query handling, crawlable paginated results, noindex on search and filters, and the search and AI training crawler rules. |
| Site smoke tests | Verified 379 JSON-LD page graphs, 392 internal paths and 405 image URLs. Confirmed valid 404s, slash redirects, enquiry links, the Tally fallback, and seven distinct testimonials on the client page. Updated the smoke assertions to match where the form and full testimonial list are presented. |
| Unit tests | 54 passed, including quote validation, impression and receipt tracking behavior, private storage, indexing policy, discovery and asset integrity. |
| Quote delivery and storage | Both lead integration suites passed against local test receivers. Confirmed receipt, selected products and quantities, branding data, retry and duplicate suppression, and private storage. WhatsApp enquiry links were checked without sending a live message. |
| Catalogue integration | Passed with a simulated Drive collection. Checked pagination and nested folders, exclusion of private files, PDF byte ranges, covers, downloads, quote prefill, the catalogue sitemap and protected refresh. |
| Browser verification | The homepage fit desktop, tablet and phone viewport widths of 1,440, 768 and 390 pixels with no horizontal overflow. Advancing from the gifting banner to the apparel banner left the single homepage H1 unchanged. The polo page and the new budget guide also fit the phone viewport, and the product page showed the selected item in its enquiry field. |

The sitemap moved from 462 canonical locations in the baseline to 379. The 85 archive-only detail pages are still available to readers, with indexing reserved for catalogue entries that meet the content and sharing checks. The two new buyer guides account for the additional indexable pages. [Baseline audit](SEO_AUDIT.md) · [Crawl evidence](docs/seo-validation.json)

## Performance comparison

| Homepage client bundle estimate | Baseline bytes | Updated bytes |
| --- | ---: | ---: |
| JavaScript | 292,689 | 300,427 |
| CSS | 225,754 | 226,041 |
| Combined gzip transfer estimate | 151,965 | 154,527 |

The comparable build-manifest estimate grew by 2,562 gzip bytes, or 1.7%, in that release. Those changes enabled responsive AVIF where available and deferred PDF reader code and documents until requested. The earlier Lighthouse run recorded mobile 71, desktop 100, mobile LCP 2.41 seconds, total blocking time 1,581 milliseconds and CLS 0. [Baseline methodology](SEO_AUDIT.md)

### Homepage follow-up on 19 December 2026

Measured the same local production-preview URL before and after the changes in a fresh mobile navigation. The baseline was commit `8a77bd5`. Both runs used Lighthouse 13.9.1, headless Chromium 158, and the built-in simulated mobile throttling.

| Mobile lab metric | Before | After |
| --- | ---: | ---: |
| Lighthouse performance score | 73 | 75 |
| Largest Contentful Paint | 2.31 s | 2.09 s |
| Total Blocking Time | 1,385 ms | 1,214 ms |
| Cumulative Layout Shift | 0 | 0 |
| Homepage JavaScript from build manifest | 299,719 bytes | 277,628 bytes |
| Homepage JavaScript and CSS gzip estimate | 154,184 bytes | 147,109 bytes |
| Hero AVIF transfer | 36,390 bytes, 800 px | 26,530 bytes, 640 px |
| Total Lighthouse transfer | 441,594 bytes | 422,798 bytes |

The mobile performance score remains below 90. The preview received 69 on the Lighthouse SEO category because its intentional `noindex` directive failed the crawlability check. Every other scored Lighthouse SEO check passed. The production SSR tests verify the indexing directives for the intended public host separately. Field LCP, INP and CLS still require the deployed site and real-user measurements.

Chromium checks confirmed a single homepage H1 and no horizontal overflow at 390, 768, and 1,440 pixels. A 390-pixel viewport with 1.75 device scale selected the new 640-pixel hero, the homepage planner link scrolled to its form, and the branding slider responded to the right arrow key after navigating to its anchor.

The follow-up build, Svelte check and 54 unit tests passed. The production indexing, Drive catalogue, enquiry delivery, private receipt, commercial SEO and smoke suites also passed. The new crawl resolved all 379 sitemap URLs with distinct titles and descriptions and zero failures. [Latest crawl output](docs/seo-validation.json)

### Canonical landing URL verification

Production-mode tests checked that all 26 requested URLs serve an indexable HTTP 200 page with a self-referencing canonical and exactly one sitemap entry. The 14 former landing URLs return direct 301 redirects with campaign parameters intact and are omitted from the sitemap. The commercial SEO audit also checked the legacy aliases and the canonical destinations in the keyword and campaign exports. [Page mapping](SEO_PAGE_MAPPING.csv)

## Production checks pending

- Verify a real published Drive catalogue and receipt using the owner's production credentials.
- Run Google Rich Results Test and Schema.org Validator against representative deployed URLs. Local checks verified that the JSON-LD parses and has the expected graph and page-specific types.
- Verify live index coverage, search queries, field Core Web Vitals and consent-gated events after release. [Search verification and measurement setup](SEARCH_CONSOLE_SETUP.md)
