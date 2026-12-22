import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rmdir, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { installMockCatalogueDrive, folderId, pdfId, refreshToken } from './helpers/mock-catalogue-drive.mjs';
import { loadTypescript } from './helpers/load-typescript.mjs';

const mock = installMockCatalogueDrive();
const serve = process.argv.includes('--serve');
if (serve) {
 const { createServer } = await import('vite');
 const preview = await createServer({ server: { host: '127.0.0.1', port: 5184, strictPort: true } });
 await preview.listen();
 console.log('Synthetic catalogue preview at http://127.0.0.1:5184');
} else {
 const receiptsRoot = resolve('.data');
 await mkdir(receiptsRoot, { recursive: true });
 const receipts = await mkdtemp(join(receiptsRoot, 'catalogue-test-'));
 process.env.LEAD_STORAGE_DIR = receipts;
 const { Server } = await import('../.svelte-kit/output/server/index.js');
 const { manifest } = await import('../.svelte-kit/output/server/manifest.js');
 const server = new Server(manifest);
 await server.init({ env: process.env });
 const send = (path, init) => server.respond(new Request('http://127.0.0.1:5184' + path, init), { getClientAddress: () => '127.0.0.1' });
 try {
  const idFor = value => 'drive-' + createHash('sha256').update(value).digest('hex').slice(0, 28);
  const id = idFor(pdfId);
  const cataloguePath = '/catalogues/' + id;
  const auth = { Authorization: 'Bearer ' + refreshToken };
  const get = path => send(path);
  for (let number = 1; number <= 13; number++) {
   const id = 'fixture-indexed-catalogue-' + number;
   mock.files.set(id, {
    ...mock.files.get(pdfId), id, name: 'Published collection ' + number + '.pdf',
    description: 'Published collection ' + number + ' with sufficient reviewed content about branding and bulk gifting.',
    properties: { ofneedsVisible: 'true', ofneedsOrder: String(20000 + number) }
   });
  }
  const duplicateId = 'fixture-exact-puma-copy';
  mock.files.get(pdfId).sha256Checksum = 'same-content';
  mock.files.get(pdfId).properties.ofneedsPreferred = 'true';
  mock.files.set(duplicateId, { ...mock.files.get(pdfId), id: duplicateId, name: 'Puma Exact Copy.pdf', properties: { ofneedsVisible: 'true' } });
  const pendingId = 'fixture-pending-approval';
  mock.files.set(pendingId, { ...mock.files.get(pdfId), id: pendingId, name: 'New Unapproved Collection.pdf', properties: {} });
  const list = await get('/catalogues');
  assert.equal(list.status, 200);
  const listing = await list.text();
  assert.match(listing, /Puma Corporate Apparel/);
  assert.match(listing, /Remote Team Kits/);
  assert.doesNotMatch(listing, /Wholesale Pricing|Confidential Outside Folder|mock-drive-access|catalogue-fixture@example.invalid/);
  assert.doesNotMatch(listing, /New Unapproved Collection|Puma Exact Copy/);
  const alias = await get('/catalogues/' + idFor(duplicateId));
  assert.equal(alias.status, 301);
  assert.equal(alias.headers.get('location'), cataloguePath);
  assert.equal((await get('/catalogues/' + idFor(pendingId))).status, 404);
  const index = listing.match(/<details[^>]*><summary[^>]*>Browse all (?:\d+) published catalogues<\/summary>(.*?)<\/details>/s)?.[1] || '';
  assert.ok(index.includes(idFor('fixture-indexed-catalogue-13')), 'Published catalogues after the first 12 have server-rendered links');
  assert.equal((await get('/')).status, 200);
  assert.match(await (await get('/sitemap-catalogues.xml')).text(), new RegExp(cataloguePath));
  assert.equal(mock.calls.filter(url => url.includes('alt=media')).length, 0, 'initial pages do not request PDF bytes');
  const detail = await get(cataloguePath);
  assert.equal(detail.status, 200);
  const html = await detail.text();
  assert.match(html, /DigitalDocument/);
  assert.match(html, /Read Catalogue/);
  assert.ok(html.includes('content="Puma Corporate Apparel. Apparel and welcome-kit examples'));
  assert.ok(new RegExp('href="[^"]*' + id + '/media/preview"').test(html));
  const query = await get('/catalogues?q=pique%20fleece');
  const results = await query.text();
  assert.equal(query.headers.get('x-robots-tag'), 'noindex, follow');
  assert.ok(/role="status"[^>]*>1 catalogue<\/p>/.test(results), 'Server-rendered search filters on reviewed keywords');
  assert.ok(results.includes('rel="canonical" href="https://www.ofneeds.com/catalogues"'));
  const cover = await get(cataloguePath + '/media/cover');
  assert.equal(cover.headers.get('content-type'), 'image/png');
  assert.ok((await cover.arrayBuffer()).byteLength > 0);
  const range = await send(cataloguePath + '/media/preview', { headers: { Range: 'bytes=0-7' } });
  assert.equal(range.status, 206);
  assert.match(range.headers.get('content-range'), /^bytes 0-7\//);
  assert.equal(await range.text(), '%PDF-1.4');
  const archiveId = fileId => 'archive-' + createHash('sha256').update(fileId).digest('hex').slice(0, 28);
  const { default: archiveReview } = await import('../src/lib/server/catalogue-review.json', { with: { type: 'json' } });
  for (const [duplicate, kept] of Object.entries(archiveReview.confirmedArchiveDuplicates)) {
   const oldRoute = '/catalogues/' + archiveId(duplicate);
   const currentRoute = '/catalogues/' + archiveId(kept);
   const oldPage = await get(oldRoute);
   assert.equal(oldPage.status, 301);
   assert.equal(oldPage.headers.get('location'), currentRoute);
   const oldPdf = await get(oldRoute + '/media/preview');
   assert.equal(oldPdf.status, 301);
   assert.equal(oldPdf.headers.get('location'), currentRoute + '/media/preview');
   const current = await get(currentRoute);
   assert.equal(current.status, 200);
   assert.doesNotMatch(await current.text(), new RegExp(duplicate));
  }
  const publicArchive = '/catalogues/' + archiveId('12gaCJDUtipdnI8JX-D3Prd5JvGz9oqn2');
  const publicDetail = await (await get(publicArchive)).text();
  assert.ok(publicDetail.includes(archiveId('12gaCJDUtipdnI8JX-D3Prd5JvGz9oqn2') + '/media/preview'));
  const publicRange = await send(publicArchive + '/media/preview', { headers: { Range: 'bytes=0-7' } });
  assert.equal(publicRange.status, 206);
  assert.equal(publicRange.headers.get('content-type'), 'application/pdf');
  assert.equal(await publicRange.text(), '%PDF-1.4');
  const warning = await get('/catalogues/' + archiveId('1bruja9uHU37jt11WbCqbv4ZFIzHjNFIa') + '/media/preview');
  assert.equal(warning.status, 502);
  assert.doesNotMatch(await warning.text(), /<title>/);
  assert.equal((await get('/catalogues/archive-0000000000000000000000000000/media/preview')).status, 404);
  const download = await get(cataloguePath + '/media/download');
  assert.match(download.headers.get('content-disposition'), /^attachment/);
  assert.match(await download.text(), /^%PDF-/);
  assert.equal((await get('/catalogues/' + idFor('fixture-outside-file-pdf') + '/media/preview')).status, 404);
  assert.equal((await get('/catalogues/' + idFor('fixture-remote-kit-pdf') + '/media/download')).status, 404);
  assert.equal((await get('/api/admin/catalogues')).status, 404);
  const status = await send('/api/admin/catalogues', { headers: auth });
  const state = await status.json();
  assert.equal(state.catalogueCount, 15);
  assert.ok(state.lastSuccessfulSync);
  const audit = await send('/api/admin/catalogues?mode=dry-run', { method: 'POST', headers: auth });
  assert.equal(audit.status, 200);
  const comparison = await audit.json();
  assert.equal(comparison.counts.duplicateContent, 1);
  assert.equal(comparison.counts.approvalPending, 1);
  const repeated = await send('/api/admin/catalogues?mode=dry-run', { method: 'POST', headers: auth });
  assert.deepEqual(await repeated.json(), comparison, 'A repeated complete scan has the same publication decisions');
  assert.equal((await send('/api/admin/catalogues', { method: 'POST', headers: auth })).status, 200);
  const quote = await get('/contact?interest=catalogue-quote&catalogue=Puma%20Corporate%20Apparel&catalogueId=' + id);
  assert.match(await quote.text(), /name="catalogue" value="Puma Corporate Apparel" readonly/);
  const receipt = await send('/contact?/quote', {
   method: 'POST',
   headers: { Origin: 'http://127.0.0.1:5184', Accept: 'application/json', 'x-sveltekit-action': 'true' },
   body: new URLSearchParams({
    name: 'Synthetic Buyer', company: 'Synthetic QA', email: 'qa@example.test', phone: '9000000000',
    enquiryType: 'buyer', catalogue: 'Puma Corporate Apparel', catalogueId: id, productRequirement: 'Polo shirts on page 2',
    quantity: '40', deliveryCity: 'Bengaluru', brandingRequirements: 'Left chest logo', notes: 'Size breakdown to follow',
    selectedProducts: '[]', submissionKey: crypto.randomUUID(), source: '/contact'
   })
  });
  assert.equal((await receipt.json()).type, 'success');
  const receiptFiles = await readdir(receipts);
  assert.equal(receiptFiles.length, 1);
  const { lead } = JSON.parse(await readFile(join(receipts, receiptFiles[0]), 'utf8'));
  assert.equal(lead.productRequirement, 'Catalogue: Puma Corporate Apparel\nhttps://www.ofneeds.com' + cataloguePath + '\n\nPolo shirts on page 2');
  assert.equal(lead.quantity, 40);
  assert.equal(lead.brandingRequirements, 'Left chest logo');
  mock.files.get(pdfId).parents = ['fixture-other-folder'];
  assert.equal((await get(cataloguePath + '/media/preview')).status, 404, 'the proxy rejects a file moved outside the folder before the next sync');
  const { createDriveCache, scanDrive } = await loadTypescript('src/lib/server/drive-catalogues.ts');
  const source = {
   metadata: async id => mock.files.get(id),
   children: async id => ({ files: [...mock.files.values()].filter(file => file.parents.includes(id)) })
  };
  let now = Date.now();
  mock.files.get(pdfId).parents = ['fixture-puma-folder'];
  const cache = createDriveCache(() => scanDrive(source, folderId), 60000, () => now);
  const initial = await cache.read();
  const previous = initial.entries.find(entry => entry.fileId === pdfId).catalogue;
  mock.files.get(pdfId).name = 'Puma Winter Edition.pdf';
  mock.files.get(pdfId).modifiedTime = '2026-12-17T07:00:00Z';
  mock.files.delete('fixture-remote-kit-pdf');
  const parent = 'fixture-summer-category';
  mock.files.set(parent, { id: parent, name: 'Summer Delivery Kits', mimeType: 'application/vnd.google-apps.folder', parents: [folderId] });
  mock.files.set('fixture-new-summer-pdf', { ...mock.files.get(pdfId), id: 'fixture-new-summer-pdf', name: 'Summer Gift Guide.pdf', parents: [parent] });
  const cached = await cache.read();
  assert.equal(cached.entries[0].catalogue.title, initial.entries[0].catalogue.title);
  now += 61000;
  const updated = await cache.read();
  const renamed = updated.entries.find(entry => entry.fileId === pdfId).catalogue;
  assert.equal(renamed.title, 'Puma Winter Edition');
  assert.equal(renamed.id, previous.id, 'rename and replacement preserve the detail URL');
  assert.notEqual(renamed.modified, previous.modified);
  assert.ok(!updated.entries.some(entry => entry.fileId === 'fixture-remote-kit-pdf'));
  assert.ok(updated.entries.some(entry => entry.catalogue.categoryAliases.includes('Summer Delivery Kits')));
  const incomplete = { ...source, children: async () => ({ files: [], incompleteSearch: true }) };
  let failSync = false;
  const lastGood = createDriveCache(() => scanDrive(failSync ? incomplete : source, folderId), 60000, () => now);
  const good = await lastGood.read();
  failSync = true;
  now += 61000;
  const stale = await lastGood.read();
  assert.equal(stale.stale, true);
  assert.deepEqual(stale.entries, good.entries, 'An incomplete page cannot remove cached catalogue records');
  console.log('PASS: crawlable catalogue index, server-filtered search, metadata, private files, PDF byte ranges, download, cover, quote prefill, sitemap and protected refresh.');
  console.log('PASS: cached snapshots, stable links across updates, new folders, additions and deletions.');
 } finally {
  mock.restore();
  for (const file of await readdir(receipts)) await unlink(join(receipts, file));
  await rmdir(receipts);
 }
}
