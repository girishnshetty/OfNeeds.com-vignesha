# SEO deployment and external setup

## Before publishing

- Set production `SEO_ENVIRONMENT=production`; keep `preview` on every staging deployment. Only the genuine www host is indexable. Do not copy `.env.example` unchanged into production.
- Confirm HTTPS certificate, apex-to-www/HTTP-to-HTTPS behavior and no redirect loops behind the hosting proxy. Preserve path and campaign query parameters during redirects. Check one hop for the newly introduced aliases; existing trailing-slash normalization remains 308.
- Supply `LEAD_WEBHOOK_URL` backed by a durable CRM/database, or a private persistent `LEAD_STORAGE_DIR`. Never place receipts in static/public/build. Serverless deployments should use the durable webhook. Confirm a real business-owned test receipt before relying on the form.
- Run `npm ci` using the committed package lock in an appropriate build environment, then `npm run check`, `npm test`, `npm run build`, `npm run test:seo`, `npm run test:seo:crawl` and the local receipt integration test. The Amplify pipeline now installs Node.js 24 and uses the tested npm lockfile, then runs the type check, unit tests and production build. The older Bun lockfile is retained as historical reference and is not used for deployment.
- Preserve the supplied product artwork and confirmed brand/client details. Review any future generated mockups before replacing product proof photography.

## Immediately after publishing

For a reproducible read-only local crawl, run the build first, start a preview in a separate terminal, and only then run the dependent checks:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 5175 --strictPort
# Separate terminal, while preview is running:
node tests/seo-crawl.mjs http://127.0.0.1:5175
node tests/seo-production.mjs
```

The in-process production test uses the built server with synthetic production-host requests; it does not contact or publish to ofneeds.com. The crawl intentionally expects preview noindex. Do not run the production test while a build is replacing its output files.

- Inspect production HTML for one title, description, canonical and robots directive, with no localhost URLs. Confirm `index, follow, max-image-preview:large` on public canonical pages and no preview X-Robots header. Keep workspace/errors noindex.
- Fetch `/sitemap.xml`, `/robots.txt`, a product, a guide, a 301 alias and an unknown URL. Require 200/200/200/200/301/404 as appropriate. Confirm sitemap URLs return 200 and contain neither aliases nor workspace.
- Check a campaign URL canonicalizes to its clean path and product search/filter state does not create new indexable variants.
- Validate structured data using [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/). Test homepage, welcome-kit package, generic product enquiry, local page and Article. Generic Service pages need not qualify for merchant rich results.
- Inspect actual CDN Cache-Control for hashed `/media`, client/gift-card logos and fonts. Confirm compression, mobile image choices, no mixed content and no console/hydration errors.
- Re-run mobile and desktop Lighthouse on deployed pages. Save reports without disabling production security or misleadingly removing noindex from staging. Use Search Console/CrUX data to assess field Web Vitals when enough real visits are available.

## Google Search Console

1. The owner creates or selects a Domain property for `ofneeds.com` and verifies the exact DNS TXT token in the DNS provider. Domain verification covers www and other protocols; it does not replace canonical redirects.
2. Alternatively verify the HTTPS URL-prefix property for `https://www.ofneeds.com/` with its real HTML token in `GOOGLE_SITE_VERIFICATION`. Domain DNS verification does not use this variable.
3. Submit `https://www.ofneeds.com/sitemap.xml` in Sitemaps. Inspect the homepage, Bangalore page, welcome-kit guide, apparel page and a product. Compare user-declared and Google-selected canonicals.
4. Request indexing for priority new/meaningfully updated pages only. Monitor Page Indexing, redirects, duplicates, crawl errors, enhancements and Core Web Vitals. Submission is a hint, not an indexing guarantee.
5. Grant least-privilege access to the actual team. No Search Console account was accessed or changed during this implementation.

## GA4, GTM, Ads and Bing

Use the real GA4 `PUBLIC_GOOGLE_TAG_ID` or the real `PUBLIC_GTM_ID`. GTM takes precedence; configure its GA4 destination once. Set Search Console association in GA4 using the owner’s properties. Validate consent behavior, cleaned page URLs and event receipt in DebugView/Realtime. Mark `generate_lead` as a key event after a successful receipt test. Treat `quote_submitted` as a compatibility event and avoid counting it again. WhatsApp clicks are enquiry intent, not closed sales.

Direct Google Ads requires the real `PUBLIC_GOOGLE_ADS_ID` and conversion label, and only sends the configured success conversion after confirmed receipt and consent. When using GTM, configure the equivalent tag there rather than loading both pipelines. No ad campaigns were enabled and no spend was authorized.

In Bing Webmaster Tools, verify ownership or import the owned Search Console property. If using HTML verification, set the exact token in `BING_SITE_VERIFICATION`. Submit the production sitemap and inspect representative URLs. No token or analytics ID has been fabricated.

## Google Business Profile checklist

- Obtain the owner-controlled verified profile URL and exact Maps pin. Confirm the full street address, building/unit, postcode, customer-visit eligibility, hours and public business name. Current confirmed detail is only **Nagarabhavi, Bengaluru, Karnataka, India**.
- Use OfNeeds, +91 70907 95666, alternate +91 97391 95666, hello@ofneeds.com and https://www.ofneeds.com consistently. Match the verified profile and owned business records before publishing a complete address.
- Select the most accurate category from the live available category list based on actual operations; do not invent an “official” category or choose unrelated categories to target keywords. Describe corporate gifts, apparel customization and onboarding kits as genuine services.
- Add original business/product/project photographs with permission, logo and cover image. Clearly distinguish digital mockups from completed projects. Keep real package inclusions and availability current.
- Confirm actual service coverage before listing Peenya, Yeshwanthpur, Rajajinagar, Whitefield, Electronic City, Manyata Tech Park, Hebbal, Koramangala, HSR Layout, Marathahalli, Bellandur, Indiranagar, MG Road or Bidadi. These were not assumed to be branches or locations.
- Ask real customers for honest reviews after fulfilled work and respond to them. Do not offer incentives, fabricate reviews or import unsupported ratings into schema. Post useful project/product updates, with permission and accurate dates.
- Once verified, add the exact profile/Maps link and complete business configuration. Reassess LocalBusiness schema only after these details are available.

## Genuine authority work

Review legitimate business directories and relevant supplier listings for consistent contact details. Pursue earned coverage, useful procurement resources, documented client projects and authorized partner references. Obtain client consent before publishing names/project evidence. No backlink purchasing, automated outreach, review fabrication or external messages were performed.
