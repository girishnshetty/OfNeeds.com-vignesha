# OfNeeds catalogue synchronization

The [local catalogue library](http://127.0.0.1:5175/catalogues), homepage and product-category catalogue sections use one server-side library. The library compares Google Drive with the existing archive. Catalogue cards preserve the OfNeeds interface and show only the available categories. PDF documents load after opening the preview.

## Current reconciliation

The connected Google Drive account listed all 145 files across two pages in the supplied customer workflow folder. The inventory contains 144 PDFs and one PowerPoint. The connector can read metadata. The website needs its own read-only service account for live serving and scheduled synchronization.

| Measure | Verified result |
| --- | ---: |
| Live Drive files found | 145 |
| Historical website source files | 97 |
| Historical website catalogue cards | 92 |
| Drive file IDs already present in the archive | 93 |
| Drive file IDs absent from the archive | 52 |
| Archive file IDs absent from the current Drive folder | 4 |
| Checksum-identical pairs confirmed | 6 |
| Verified duplicate PDF sources removed from the website archive | 5 |
| Restricted Drive files excluded, including a checksum-identical copy | 2 |
| Previously presented restricted catalogue cards removed | 1 |
| Empty Drive files flagged | 7 |
| New source records awaiting approval after restriction checks | 51 |
| Editions automatically replaced | 0 |
| New Drive files published to the local storefront | 0 |
| Remote broken links repaired | 0 |
| Current local catalogue cards | 91 |
| Current local cards with a previously recorded downloadable source | 84 |

The website keeps one archive source for each checksum-confirmed catalogue. Old duplicate detail and preview URLs redirect to the retained file. OfNeeds removed redundant Eureka Forbes, Notty Nuts, Puma, TintBox and uppercase sources from the website archive. The comparison includes a row for each of the 145 Drive files and the 4 historical sources absent from that folder. The approval-pending total is a source-file count and includes copies. Counts in the category breakdown can overlap because one catalogue can cover several categories. Live download permissions, thumbnails, complete document contents, and pricing approval remain unverified through the website service account.

The local fallback still uses historical Drive URLs. Seven empty files already show a request-copy action. Previously available historical links, including the four archive-only files, need an authenticated recheck before production. The comparison uses checksum evidence to confirm duplicate bytes. Different Puma editions and other uncertain matches stay available for review.

## Publication and credentials

1. Set `GOOGLE_DRIVE_FOLDER_ID=1mO-eeV-4dVE-8AUtDQOuJI80twGfsw7r`. Configure `GOOGLE_DRIVE_CLIENT_EMAIL` and `GOOGLE_DRIVE_PRIVATE_KEY` as private server environment variables for a service account with Viewer access to the supplied folder. The key can use real newlines or escaped newlines. Configure it through the business’s normal credential process. [Google service account configuration](https://developers.google.com/identity/protocols/oauth2/service-account)
2. Use `GOOGLE_DRIVE_APPROVE_FOLDER=false` for a mixed folder. An authorized Drive publisher can set `ofneedsVisible=true` on each customer-approved file. Use whole-folder approval only for a dedicated, reviewed publishing folder. The website’s service account uses read-only access and makes no changes to Drive files or sharing. [Drive custom file properties](https://developers.google.com/workspace/drive/api/guides/properties)
3. Set a private `GOOGLE_DRIVE_REFRESH_TOKEN` of at least 32 characters for the authenticated sync API. Use `GOOGLE_DRIVE_SYNC_SECONDS` for the cache interval. It defaults to 86,400 seconds. The separate `CATALOGUE_SYNC_ORIGIN` option points the local command at the intended server.

| Drive property | Purpose |
| --- | --- |
| `ofneedsTitle`, `ofneedsBrand`, `ofneedsDescription` | Reviewed customer-facing title, brand and contents summary |
| `ofneedsCategory`, `ofneedsCategories`, `ofneedsKeywords` | Category and product terms verified against the catalogue |
| `ofneedsYear`, `ofneedsEdition` | Verified year and edition |
| `ofneedsPreferred` | Choose the approved source to retain in a byte-identical group |
| `ofneedsSupersedes` | Older Drive file ID. The replacement needs a later verified year and matching brand and primary category |
| `ofneedsDownload=false` | Hide the download action and disable the attachment endpoint |
| `ofneedsFeatured`, `ofneedsOrder` | Homepage inclusion priority and featured ordering |

Classification combines titles, folder names, and approved descriptions and product keywords. Scanned PDF content and PowerPoint content are not crawled automatically for classification. Drive thumbnails are used when available. The existing archive uses local WebP covers where present. PDF search, zoom, fullscreen and partial byte loading are supported for proxied PDFs. PowerPoint is offered as an approved download. Archive PDFs use the same-site reader when their recorded public Drive source returns PDF bytes without signing in. The server needs outbound access to Google Drive. The preview offers direct Drive and request-copy links when Drive returns a warning or access screen.

## Running sync

- Run `npm.cmd run sync:catalogues -- --dry-run` with the server running. The command writes the comparison CSV to `.tmp/catalogue-comparison.csv`, or to `CATALOGUE_SYNC_CSV`. Use a private location when sharing reports.
- Run `npm.cmd run sync:catalogues` to refresh the active snapshot. The same authenticated POST can be scheduled daily by the hosting platform. The existing Buyer Workspace is separate from administration. Sync is available through the protected API and command.
- A successful complete scan updates the worker’s snapshot. Failed or incomplete scans keep the previous successful worker snapshot, and a cold worker can fall back to the existing archive. Status and the last 20 sync attempts are available through the protected API. Long-term cross-worker persistence depends on the hosting environment.
- Before rollout, compare the latest dry run with the connector inventory. Verify approved PDF and PPTX delivery and thumbnails with the website service account. Confirm that a restricted file stays excluded, then test a real quote handoff and the catalogue sitemap.

The archive checkpoint is in `.tmp/catalogue-checkpoint-20261222-200311/`. It contains the original catalogue inventory and the backed-up cover removed from the public site. No original Google Drive files or sharing permissions were changed.

## Implementation and checks

- The Drive client, scan, catalogue library and protected admin endpoint handle pagination, approval, checksums, redirects, status and dry-run reporting. The catalogue sitemap uses the same active records as the storefront.
- The library page, catalogue cards, cover, detail page and PDF reader handle discovery and viewing. The homepage and category catalogue sections share the same library. Quote and WhatsApp handoffs carry the catalogue title and OfNeeds link.
- Svelte diagnostics, the production build, 54 unit tests, production SEO tests and catalogue integration passed. The integration checked two identical dry runs, incomplete scans, private-file exclusion, byte-identical redirects, PDF range requests, download permissions and quote prefilling.
- Chrome confirmed four, three and two cards per row at 1,440, 768 and 390 pixels, respectively. The browser checks covered catalogue filtering, sorting, lazy PDF previews, text search, and enquiry links. PDF delivery was exercised using isolated test fixtures. Live website-to-Drive delivery still needs the service account.
