import { createHash, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { catalogueBrand, catalogueCategoriesFor, cataloguePath, catalogueYear, type Catalogue } from '../catalogue-library';
import { catalogueCollections } from '../data/catalogues';
import { createDriveClient, DriveError, folderMime, validDriveId } from './drive-client';
import { createDriveCache, isApprovedDriveFile, isPublished, scanDrive, type CatalogueScanReport, type DriveEntry } from './drive-catalogues';
import review from './catalogue-review.json';

const archiveId = (id: string) => 'archive-' + createHash('sha256').update(id).digest('hex').slice(0, 28);
function archivePreview(id: string, file: { available: boolean; preview: string; download: string; format: string }) {
 if (!file.available) return { preview: null, sourcePreview: null };
 if (file.format === 'PDF' && file.download) {
  return { preview: cataloguePath(id) + '/media/preview', sourcePreview: file.preview };
 }
 return { preview: file.preview, sourcePreview: null };
}

const legacy = catalogueCollections.map(collection => {
 const file = collection;
 const sources = collection.sources;
 const title = file.displayName;
 const categories = catalogueCategoriesFor(file.category, title);
 const category = categories[0];
 const catalogue: Catalogue = {
  id: archiveId(collection.id),
  title, category, categories, categoryAliases: [file.category], brand: catalogueBrand(title),
  year: catalogueYear(title), edition: null,
  description: `Browse ${title} for ${category.toLowerCase()} ideas and request availability, customization and bulk pricing from OfNeeds.`,
  keywords: sources.map(source => source.sourceName).join(' '),
  format: file.format === 'PPTX' ? 'PPTX' : 'PDF',
  size: file.size || null, created: null, modified: null,
  cover: file.hasCover ? file.image : null,
  ...archivePreview(archiveId(collection.id), file), download: file.available ? file.download : null,
  featured: false, indexable: false, order: file.hasCover && file.available ? 100 : file.available ? 200 : 300,
  ...(sources.length > 1 ? { copies: sources.filter(source => source.available).map(source => ({
   title: source.sourceName, preview: source.preview, download: source.download, size: source.size
  })) } : {})
 };
 return { catalogue, fileIds: sources.map(source => source.id), copies: sources };
});

const folderId = env.GOOGLE_DRIVE_FOLDER_ID?.trim() || '';
const email = env.GOOGLE_DRIVE_CLIENT_EMAIL?.trim() || '';
const privateKey = (env.GOOGLE_DRIVE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
const refreshSeconds = Math.min(86400, Math.max(60, Number(env.GOOGLE_DRIVE_SYNC_SECONDS) || 86400));
const configured = Boolean(folderId || email || privateKey);
const client = validDriveId(folderId) && email && privateKey ? createDriveClient({ email, privateKey }) : null;
const approveFolder = env.GOOGLE_DRIVE_APPROVE_FOLDER === 'true';
let scanReport: CatalogueScanReport | null = null;
const logs: { time: string; result: string; files?: number }[] = [];
function logSync(result: string, files?: number) {
 logs.unshift({ time: new Date().toISOString(), result, files });
 logs.splice(20);
}
const cache = client ? createDriveCache(async () => {
 try {
  const entries = await scanDrive(client, folderId, AbortSignal.timeout(18000), report => { scanReport = report; }, approveFolder);
  logSync('Complete', scanReport?.seen);
  return entries;
 } catch (error) {
  logSync('Failed, retained previous records');
  throw error;
 }
}, refreshSeconds * 1000) : null;

function mergeLibrary(entries: DriveEntry[], report: CatalogueScanReport | null) {
 const items = entries.filter(entry => !entry.redirectsTo).map(entry => entry.catalogue);
 const redirects = new Map<string, string>();
 const byFile = new Map(entries.map(entry => [entry.fileId, entry]));
 const verifiedHashes = new Map(Object.entries(review.confirmedArchiveDuplicateSha256));
 for (const [duplicate, retained] of Object.entries(review.confirmedArchiveDuplicates)) {
  redirects.set(archiveId(duplicate), archiveId(retained));
  const publishedCopy = byFile.get(duplicate);
  const checksum = verifiedHashes.get(duplicate);
  // A file replaced in Drive with different bytes is a separate catalogue.
  if (!byFile.has(retained) && checksum && publishedCopy?.hashes.includes(checksum)) {
   byFile.set(retained, publishedCopy);
  }
 }
 const blocked = new Set(report?.decisions.filter(item => ['Restricted', 'Inaccessible', 'Empty file', 'Awaiting approval'].includes(item.status)).map(item => item.id));
 for (const entry of entries) {
  if (entry.redirectsTo) redirects.set(entry.catalogue.id, entry.redirectsTo);
 }
 for (const record of legacy) {
  const matches = record.copies.map(copy => byFile.get(copy.id)?.catalogue.id);
  if (matches.every(Boolean)) {
   redirects.set(record.catalogue.id, matches[0]!);
   continue;
  }
  const usable = record.copies.filter(copy => !blocked.has(copy.id) && !byFile.has(copy.id));
  const first = usable[0];
  if (!first) continue;
  if (usable.length === record.copies.length) {
   items.push(record.catalogue);
   continue;
  }
  items.push({
   ...record.catalogue, title: first.displayName, size: first.size || null, cover: first.hasCover ? first.image : null,
   ...archivePreview(record.catalogue.id, first), download: first.available ? first.download : null,
   keywords: usable.map(copy => copy.sourceName).join(' '),
   copies: usable.length > 1 ? usable.filter(copy => copy.available).map(copy => ({
    title: copy.sourceName, preview: copy.preview, download: copy.download, size: copy.size
   })) : undefined
  });
 }
 for (const [from, destination] of redirects) {
  let target = destination;
  while (redirects.has(target)) target = redirects.get(target)!;
  redirects.set(from, target);
 }
 return { items, redirects };
}

export async function readCatalogueLibrary() {
 const result = await cache?.read();
 return { ...mergeLibrary(result?.entries ?? [], scanReport),
  source: result?.available ? 'drive' as const : 'archive' as const,
  stale: result?.stale ?? false,
  syncUnavailable: configured && !result?.available,
  lastSuccessfulSync: result?.lastSuccessfulSync ?? null };
}

export function catalogueAdminAuthorized(request: Request) {
 const expected = env.GOOGLE_DRIVE_REFRESH_TOKEN?.trim() || '';
 const provided = request.headers.get('authorization') || '';
 if (expected.length < 32 || provided.length > 512) return false;
 const digest = (value: string) => createHash('sha256').update(value).digest();
 return timingSafeEqual(digest(provided), digest('Bearer ' + expected));
}

export async function catalogueAdminStatus(refresh = false) {
 const state = refresh ? await cache?.read(true) : cache?.status();
 const counts = scanReport && Object.fromEntries(Object.entries(scanReport).filter(([key]) => key !== 'decisions'));
 return {
  configured: Boolean(cache),
  available: state?.available ?? false,
  stale: state?.stale ?? false,
  catalogueCount: state?.entries.filter(item => !item.redirectsTo).length ?? 0,
  scanReport: counts,
  logs,
  archiveReport: configured ? null : {
   unavailable: legacy.filter(({ catalogue }) => !catalogue.preview && !catalogue.download).length,
   groupedCopies: legacy.filter(({ catalogue }) => catalogue.copies?.length).length
  },
  lastSuccessfulSync: state?.lastSuccessfulSync ?? null,
  nextAttempt: state?.nextAttempt ?? null
 };
}

export async function catalogueDryRun() {
 if (!client) throw new DriveError(503, false);
 let scan: CatalogueScanReport | undefined;
 const entries = await scanDrive(client, folderId, AbortSignal.timeout(18000), summary => { scan = summary; }, approveFolder);
 const merged = mergeLibrary(entries, scan ?? null);
 const previous = new Set(legacy.flatMap(record => record.fileIds));
 const decisions = scan?.decisions ?? [];
 const rows = decisions.map(item => ({
  catalogue: item.title, previousStatus: previous.has(item.id) ? 'Existing archive' : 'Not on website',
  newStatus: item.status, action: item.action
 }));
 const classified = new Set(decisions.map(item => item.id));
 for (const record of legacy) {
  if (record.fileIds.some(id => classified.has(id))) continue;
  rows.push({ catalogue: record.catalogue.title, previousStatus: 'Existing archive', newStatus: 'Retained', action: 'Review archive source' });
 }
 const groupCounts = (values: string[]) => values.reduce<Record<string, number>>((counts, name) => {
  counts[name] = (counts[name] ?? 0) + 1;
  return counts;
 }, Object.create(null));
 return {
  active: merged.items.length,
  added: entries.filter(entry => !entry.redirectsTo && !previous.has(entry.fileId)).length,
  byBrand: groupCounts(merged.items.map(item => item.brand || 'Unspecified')),
  byCategory: groupCounts(merged.items.flatMap(item => item.categories ?? [item.category])),
  counts: scan && Object.fromEntries(Object.entries(scan).filter(([key]) => key !== 'decisions')),
  redirects: [...merged.redirects].map(([from, to]) => [cataloguePath(from), cataloguePath(to)]),
  rows
 };
}

export async function catalogueMedia(id: string, kind: string, range: string | undefined, signal: AbortSignal) {
 if (!client || !cache || !/^drive-[a-f0-9]{28}$/.test(id)) throw new DriveError(404, false);
 const result = await cache.read();
 if (!result.available) throw new DriveError(503, true);
 const entry = result.entries.find(item => item.catalogue.id === id);
 if (!entry || !['cover', 'preview', 'download'].includes(kind)) throw new DriveError(404, false);
 if (kind === 'preview' && !entry.catalogue.preview || kind === 'download' && !entry.catalogue.download) throw new DriveError(404, false);
 const file = await verifyFile(entry, signal);
 if (kind === 'cover') {
  if (!file.thumbnailLink) throw new DriveError(404, false);
  return { response: await client.thumbnail(file.thumbnailLink, signal), entry };
 }
 if (kind === 'download' && file.properties?.ofneedsDownload === 'false') throw new DriveError(404, false);
 return { response: await client.media(file.id, range, signal), entry };
}

// Recheck the actual ancestry before sending any file bytes, including after parent moves.
async function verifyFile(entry: DriveEntry, signal: AbortSignal) {
 const [file, ...parents] = await Promise.all([
  client!.metadata(entry.fileId, signal),
  ...entry.ancestors.map(ancestor => client!.metadata(ancestor.id, signal))
 ]);
 if (file.id !== entry.fileId || !file.parents?.includes(entry.parent) || !isApprovedDriveFile(file, approveFolder) ||
     file.mimeType !== entry.mimeType || file.size === '0' || file.capabilities?.canDownload !== true) throw new DriveError(404, false);
 for (const [index, parent] of parents.entries()) {
  const expected = entry.ancestors[index];
  if (parent.id !== expected.id || parent.mimeType !== folderMime || !isPublished(parent) ||
      expected.parent && !parent.parents?.includes(expected.parent)) throw new DriveError(404, false);
 }
 return file;
}
