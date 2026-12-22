# OfNeeds premium platform audit and implementation plan

Assessment: 14 December 2026, before the changes in this implementation. Scope: source/routing/component review, live desktop/mobile/tablet inspection and the existing local production measurement/SEO reports. Ratings are a transparent design-review rubric, not independent certification, customer research or a guarantee of conversion uplift.

## Baseline assessment

| Area | Rating / 10 | Evidence and limits |
|---|---:|---|
| Design | 7.8 | Consistent OfNeeds identity, real supplied logos and distinct product mockups. The header, hero and many equal-weight sections compete for attention; compact card typography feels dense. |
| Functionality | 6.8 | Working catalogue, filters, RFQ shortlist, kit brief, product enquiries, catalogues and WhatsApp. Missing autocomplete, product comparison, occasion filtering and a reusable spending planner. |
| Performance | 6.6 | Existing same-day mobile Lighthouse score 66; desktop 82. Mobile LCP 2.4 s and CLS 0, but TBT 3,910 ms varied substantially across runs. These are prior local lab measurements, not current field INP or production CWV. |
| SEO | 8.5 | Previous full crawl: 377 canonical pages, unique metadata, accurate status codes, schema and no broken internal targets. Preview noindex is intentional; production-host behavior is separately tested. Search Console/organic outcomes are unconnected. |
| User experience | 7.2 | Mobile navigation opens/closes and 390/768/1440 layouts have no horizontal overflow. Searching “tshirts” produces zero products despite the polo selection. No live suggestions or comparison decision aid. |

The unweighted baseline review is approximately **7.4/10**. The requested 9.5 is a stretch quality goal, not a number to assign without evidence. A complete enterprise-platform rating must also account for authenticated accounts, real quotation/order state, durable lead delivery and real-user performance.

Measured live baseline: homepage height **13,058 px at 1440 px**, **20,249 px at 390 px**, and **1,613 DOM elements** at the inspected desktop state. The very long mobile journey deserves simplification, especially before a buyer reaches the quotation form. Before screenshots are saved in the sibling `outputs/premium-before-desktop.jpg` and `premium-before-mobile.jpg`.

## Existing pages and journeys

- Home: three rotating banners, eight client identities, categories, supplier brand range, products, occasions, two priced kits, branding comparison, benefits/process, feedback-derived stories, testimonials, FAQs and full enquiry form.
- `/products`: ten confirmed enquiry selections/packages, category/budget filters, search, sorting, pagination and mobile filter dialog. Product-specific brand/material/MOQ filters correctly remain conditional on verified data; no such values should be invented to make filters look populated.
- `/products/[slug]`: product/gallery, relevant known specifications, quantity shortlist, quick/full enquiry, WhatsApp and related products. Generic categories are sourcing enquiries rather than stocked SKUs.
- Commercial landing routes: local gifting, apparel, welcome kits, product categories, programmes, occasions, budgets and related links; retained instead of duplicating canonical pages.
- `/gift-cards` and brand routes: existing real listings, denominations, brand discovery and quotation planning; preserve this separate pricing model.
- `/catalogues`, `/brands`, `/clients`, `/about`, `/insights` and articles: useful supporting discovery and credibility. Only supplied/confirmed business material is published.
- `/contact`: buyer, supplier and other journeys; validates required fields and reports success only after the configured receipt mechanism succeeds. Existing external Tally and prepared WhatsApp paths remain.
- `/workspace`: browser-local procurement drafts, manual reviews and fulfilment notes. It is **not** secure client authentication, a shared CRM or live supplier/order tracking.
- Policies, errors, sitemap and robots: preserve current protections and accurate canonical behavior.

Existing RFQ, saved shortlist, recently viewed products, catalogue downloads, fixed branding previews, kit planning and WhatsApp must be enhanced rather than rebuilt.

## Priorities and business value

| Priority | Improvement | Business value | Delivery / dependency |
|---|---|---|---|
| Critical | Reliable production enquiry receipt | Prevent lost corporate leads | Existing durable webhook/private persistent store must be configured by the owner; preserve receiver validation and no-false-success behavior. |
| Critical | Reduce initial work without breaking public HTML | Faster first visits and accessible interactions | Defer closed quick-enquiry content, remove unnecessary initial work, retain SSR navigation/content; measure production output. |
| High | Smart autocomplete and tolerant search | Prevent zero-result exits for ordinary terms such as “tshirts” and “sipper” | Local catalogue/collection index, accessible keyboard selection; no third party. |
| High | Occasion-aware discovery and stable filter state | Help HR and procurement browse around a real requirement | Editorial use-case mapping; retain only verified price/specification filters. |
| High | Compare up to three products and hand off to RFQ | Reduce decision friction and preserve multi-product intent | Browser-tab IDs only; transparent unknown values; no fake specifications. |
| High | Gift finder with a spending calculator | Turn an unclear requirement into a usable quotation brief | Explainable matching of existing selections; user-entered quantity/budget, not invented selling prices. |
| High | Clearer hero, product actions and responsive hierarchy | Improve comprehension and make quote/shortlist actions easier to use | Preserve deep teal, navy, orange, supplied logo and existing photography; restrained animation with reduced-motion support. |
| High | Buyer/industry entry points | Route relevant audiences to the right existing solutions | Use-case recommendations for technology teams, professional services and events, without unverified industry case-study claims. |
| Medium | Customer-logo placement preview | Let buyers visualize branding earlier | Browser-local raster logo preview, explicit artwork/sample disclaimer; no upload transmission or production-proof claim. |
| Medium | Progressive enquiry detail | Reduce visual overload while preserving full RFQ fields | Keep required fields visible and optional detail accessible; retain current validation and integrations. |
| Medium | Analytics/CRM measurement | Measure qualified enquiries rather than button clicks alone | Real account IDs, consent and CRM integration required; retain existing environment-based configuration. |
| Optional | AI-powered recommendations | Potential conversational discovery | Requires a server-side model provider, credentials, usage limits, privacy controls and evaluated catalogue grounding. The local finder must not be called AI. |
| Optional | Corporate login and shared enquiry dashboard | Support repeat procurement teams | Authentication provider, account/tenant authorization, durable database, recovery/verification and audit logs required. |
| Optional | Live quotation/order tracking | Give buyers trustworthy status visibility | CRM/ERP/order API, actual reference IDs, ownership checks and supplier events required; local draft notes are not live tracking. |

## Requested feature disposition

| Feature | Current state | Plan |
|---|---|---|
| Autocomplete | Missing | Implement |
| Brand/category/price/occasion filtering | Category/verified package price present; brand fields conditional; occasion absent | Improve search/state and add occasion without fabricating brand SKUs |
| Interactive customization | Fixed OfNeeds before/after previews | Preserve; add a clearly limited local logo placement preview if source framing supports it |
| Build your own kit | Existing working brief builder | Preserve and connect planner recommendations to the same RFQ journey |
| Budget calculator | Budget capture only | Implement explicit planning calculations |
| Bulk enquiry / multi-product RFQ | Existing | Preserve, add compare-to-shortlist handoff |
| Wishlist / shortlisting | Existing enquiry shortlist | Keep one useful saved selection model instead of duplicate wishlists |
| Product comparison | Missing | Implement |
| Catalogues | Existing | Preserve genuine downloads and source labels |
| AI recommendations | No provider | Deliver guided recommendations honestly; document AI integration gate |
| Industry / occasion solutions | Existing occasion pages and programmes | Add clearer buyer entry points and occasion filters |
| WhatsApp / recent products | Existing | Preserve prefills, private handling and session-only history |
| Login / tracking | Local workspace only | Backend phase; no fake login, account security or order states |

## Design and performance direction

Use OfNeeds’ deep-teal brand surfaces, navy typography, warm orange actions and light blue/ivory supporting surfaces. Improve spacing, line length, meaningful groupings, focus states and touch targets. Make product hover states a subtle card lift/border change; do not crop the carefully fitted product images. Keep customer proof authentic and link to the full client page instead of repeating every testimonial throughout the home journey.

Performance work must be reversible and measured. The earlier content-visibility experiment caused layout overlap and was removed; do not repeat it indiscriminately. Prefer reducing inactive DOM/JS and avoid new heavy libraries, automatic animation libraries, artificial “trending” statistics or unsupported delivery claims.

## Phased roadmap

1. **Discovery and decision support (this implementation):** tolerant search/autocomplete, occasion filters, comparison, budget/gift planning and an RFQ handoff. Verify keyboard, reload/back behavior and invalid data.
2. **Premium interface and conversion (this implementation):** focused hero and buyer entry points, product cards, navigation/footer polish, simpler enquiry presentation and local branding preview where valid. Preserve all existing data and contact paths.
3. **Validation and performance (this implementation):** type/unit/HTTP checks, real browser desktop/tablet/mobile journeys, before/after payload and lab evidence where the host permits. Report remaining gaps instead of assigning an unsupported 9.5.
4. **Authenticated operations (integration phase):** owner-selected identity, database, CRM and delivery systems, followed by secure customer accounts, shared RFQ state and real tracking. No external service or public deployment is authorized merely by this local redesign task.

## Competitor benchmark

Qualitative public-page observations on 14 December 2026, not claimed conversion data or copied creative work:

- [PrintStop](https://www.printstop.co.in/): product/category-led search and detailed catalogue navigation support purposeful buying.
- [BrandSTIK](https://www.brandstik.com/theme): theme, occasion and programme entry points help buyers who do not know a product name.
- [Consortium Gifts](https://consortiumgifts.com/): distinct product and service categories separate selection from programme fulfilment.
- [G Square Gifts](https://gsquaregifts.com/): quick requirement capture and welcome-kit discovery shorten the path into an enquiry.

OfNeeds should differentiate through useful shortlist/compare/planning tools, clear specification questions and honest quote handling. Competitor brand counts, speed promises, client statistics or certifications must not be copied as OfNeeds claims.

## Quality gates

Require search aliases to return relevant real selections; autocomplete keyboard/escape behavior; a three-item comparison cap; invalid/stale session data rejection; exact user-budget arithmetic; correct kit prices and RFQ quantities; verified-only product facts; no overflow at mobile/tablet/desktop widths; no console/hydration errors; valid SSR metadata and public links; preserved private receipt behavior. Measure lab performance separately from unavailable real-user and organic-conversion data.
