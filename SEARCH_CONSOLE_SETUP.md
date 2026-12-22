# Search Console, Bing and conversion setup

1. Deploy the verified commit to the existing OfNeeds host. Confirm HTTPS and the www address. Preview environments should keep `SEO_ENVIRONMENT=preview`. The production deployment should omit that setting or use `production`.
2. Add the business-controlled domain property in Google Search Console and verify it through DNS. If using a URL-prefix property with Google’s HTML tag, store the verification value in `GOOGLE_SITE_VERIFICATION`. Use the supplied Bing verification value in `BING_SITE_VERIFICATION` where applicable. Verification tags are public tokens. Store Google Drive and lead credentials separately as server secrets.
3. Submit `https://www.ofneeds.com/sitemap.xml`. It indexes the page, category, product, brand, blog and catalogue sitemaps. Check read status and last discovery for each child. Use inspection on the homepage, Bengaluru page, a product, a guide and an approved catalogue detail after deployment.
4. Configure one analytics path. `PUBLIC_GTM_ID` enables the GTM pipeline. Otherwise use `PUBLIC_GOOGLE_TAG_ID` for direct GA4. Document consent and reporting responsibilities. Visitors can change their preferences in the footer.
5. Mark `quote_request_submitted` as the buyer conversion event. Separately measure `contact_form_submitted` for other successful receipts if useful. Replace any earlier conversions based on `generate_lead` or `quote_submitted` from this website. For direct Ads, configure the actual `PUBLIC_GOOGLE_ADS_ID` and `PUBLIC_GOOGLE_ADS_CONVERSION_LABEL` only when authorized. With GTM, add the conversion through the container using the new buyer receipt event.
6. Inspect a test receipt in GA4 DebugView with consent enabled. Confirm that resubmitting the same receipt sends only one conversion. WhatsApp, phone, email, product enquiries, welcome-kit actions and catalogue actions measure interactions. External Tally and WhatsApp delivery status remains outside the site's analytics unless the business configures a verified integration.

| Event | Trigger |
| --- | --- |
| `quote_request_submitted` | A buyer enquiry receives a confirmed private receipt. |
| `contact_form_submitted` | A supplier or other contact enquiry receives a confirmed private receipt. |
| `whatsapp_click`, `phone_click`, `email_click` | A visitor opens the corresponding contact channel. |
| `catalogue_preview`, `catalogue_download` | A visitor opens or requests a catalogue file. |
| `product_enquiry`, `welcome_kit_enquiry` | A visitor starts the product or kit enquiry flow. |

The application sends allowlisted IDs only and strips query values from the page location. Consent remains an application requirement for all connected measurement tags. Review automatic platform collection features before enabling them. Clarity is optional and currently unconfigured.

[Search Console documentation](https://support.google.com/webmasters/) · [Bing Webmaster Tools](https://www.bing.com/webmasters/)
