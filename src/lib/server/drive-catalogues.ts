import { createHash } from 'node:crypto';
import { catalogueBrand, catalogueCategoriesFor, catalogueIdentity, catalogueYear, type Catalogue } from '../catalogue-library';
import { displayCatalogueName } from '../data/catalogues';
import { DriveError, folderMime, pdfMime, presentationMime, validDriveId, type DriveFile } from './drive-client';
import review from './catalogue-review.json';

export type MetadataSource = {
 metadata(id: string, signal?: AbortSignal): Promise<DriveFile>;
 children(id: string, cursor: string | undefined, signal?: AbortSignal): Promise<{ files: DriveFile[]; nextPageToken?: string; incompleteSearch?: boolean }>;
};

export interface DriveEntry {
 catalogue: Catalogue;
 fileId: string;
 parent: string;
 ancestors: { id: string; parent: string | null }[];
 mimeType: string;
 sourceName: string;
 hashes: string[];
 preferred: boolean;
 sizeBytes: number | null;
 supersedes?: string;
 redirectsTo?: string;
}

export type CatalogueDecision = { id: string; title: string; status: string; action: string; target?: string };
export type CatalogueScanReport = {
 seen: number; empty: number; inaccessible: number; restricted: number; approvalPending: number;
 duplicateListings: number; duplicateContent: number; replaced: number; missingCovers: number; manualReview: number; decisions: CatalogueDecision[];
};

export const isSensitiveCatalogue = (name: string) =>
 /\b(?:confidential|internal(?: only| use)?|dealer\s+(?:pricing|price(?: list)?|rate(?: card| sheet)?)|wholesale\s+pric(?:e|ing)|stock\s+(?:sheet|list|report)|current\s+stoc(?:k|sk)|restricted)\b/i.test(name.replace(/[_-]+/g, ' '));
const reviewFingerprint = (kind: 'id' | 'checksum', value: string) =>
 createHash('sha256').update('ofneeds-catalogue:' + kind + ':' + value).digest('hex');
export const isPublished = (file: DriveFile) =>
 !file.trashed && file.properties?.ofneedsVisible !== 'false' && !/^[._]/.test(file.name) && !isSensitiveCatalogue(file.name) &&
 !review.excludedIdFingerprints.includes(reviewFingerprint('id', file.id)) &&
 ![file.sha256Checksum, file.md5Checksum].some(hash => hash && review.excludedChecksumFingerprints.includes(reviewFingerprint('checksum', hash)));
export const isApprovedDriveFile = (file: DriveFile, approveFolder = false) =>
 isPublished(file) && (approveFolder || file.properties?.ofneedsVisible === 'true');

const clean = (value?: string, limit = 200) => value?.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, limit) || '';
const iso = (value?: string) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;
const sizeLabel = (value?: string) => {
 const bytes = Number(value);
 if (!Number.isSafeInteger(bytes) || bytes <= 0) return null;
 if (bytes < 1048576) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
 return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(bytes / 1048576) + ' MB';
};

export async function scanDrive(source: MetadataSource, rootId: string, signal?: AbortSignal, report?: (summary: CatalogueScanReport) => void, approveFolder = false) {
 const root = await source.metadata(rootId, signal);
 if (root.id !== rootId || root.mimeType !== folderMime || !isPublished(root)) throw new DriveError(404, false);
 const seen = new Set([rootId]);
 const files = new Map<string, DriveEntry>();
 const seenFiles = new Set<string>();
 const summary: CatalogueScanReport = { seen: 0, empty: 0, inaccessible: 0, restricted: 0, approvalPending: 0, duplicateListings: 0, duplicateContent: 0, replaced: 0, missingCovers: 0, manualReview: 0, decisions: [] };
 const record = (file: DriveFile, status: string, action: string) => summary.decisions.push({ id: file.id, title: file.name, status, action });
 type Folder = { id: string; names: string[]; ancestors: DriveEntry['ancestors'] };
 let pending: Folder[] = [{ id: rootId, names: [], ancestors: [{ id: rootId, parent: null }] }];
 let pages = 0;

 async function scanFolder(folder: Folder): Promise<Folder[]> {
  let cursor: string | undefined;
  const cursors = new Set<string>();
  const folders: Folder[] = [];
  do {
   if (++pages > 250) throw new DriveError(503, true);
   const response = await source.children(folder.id, cursor, signal);
   if (response.incompleteSearch || !Array.isArray(response.files)) throw new DriveError(503, true);
   cursor = response.nextPageToken;
   if (cursor && cursors.has(cursor)) throw new DriveError(503, true);
   if (cursor) cursors.add(cursor);
   for (const file of response.files) {
    if (!validDriveId(file.id) || !file.parents?.includes(folder.id)) continue;
    if (file.mimeType === folderMime) {
     if (!isPublished(file)) { record(file, 'Restricted folder', 'Excluded subtree'); continue; }
     if (seen.has(file.id)) continue;
     if (folder.ancestors.length >= 15) throw new DriveError(503, true);
     seen.add(file.id);
     folders.push({
      id: file.id,
      names: [...folder.names, clean(file.name)],
      ancestors: [...folder.ancestors, { id: file.id, parent: folder.id }]
     });
     continue;
    }
    if (![pdfMime, presentationMime].includes(file.mimeType)) continue;
    if (seenFiles.has(file.id)) { summary.duplicateListings++; continue; }
    seenFiles.add(file.id);
    summary.seen++;
    if (!isPublished(file)) { summary.restricted++; record(file, 'Restricted', 'Excluded'); continue; }
    if (file.size === '0') { summary.empty++; record(file, 'Empty file', 'Request a new copy'); continue; }
    if (file.capabilities?.canDownload !== true) { summary.inaccessible++; record(file, 'Inaccessible', 'Review access'); continue; }
    if (!isApprovedDriveFile(file, approveFolder)) { summary.approvalPending++; record(file, 'Awaiting approval', 'Keep private'); continue; }
    const properties = file.properties ?? {};
    const title = clean(properties.ofneedsTitle) || clean(displayCatalogueName(file.name));
    if (!title) { record(file, 'Missing title', 'Review before publishing'); continue; }
    const id = 'drive-' + createHash('sha256').update(file.id).digest('hex').slice(0, 28);
    const brand = clean(properties.ofneedsBrand) || catalogueBrand([...folder.names, title].join(' '));
    const categories = catalogueCategoriesFor(clean(properties.ofneedsCategory), clean(properties.ofneedsCategories),
     ...folder.names, title, clean(properties.ofneedsKeywords), clean(properties.ofneedsDescription || file.description, 550));
    const category = categories[0];
    const format = file.mimeType === pdfMime ? 'PDF' : 'PPTX';
    const asset = '/catalogues/' + id + '/media/';
    const modified = iso(file.modifiedTime);
    const rank = Number(properties.ofneedsOrder);
    const originalDescription = clean(properties.ofneedsDescription || file.description, 550);
    const edition = clean(properties.ofneedsEdition, 100) || null;
    const year = catalogueYear(clean(properties.ofneedsYear) || edition || title);
    if (!file.thumbnailLink) summary.missingCovers++;
    const catalogue: Catalogue = {
     id, title, category, categories, categoryAliases: folder.names, year, edition,
     brand,
     description: originalDescription || `Browse ${title} for ${category.toLowerCase()} ideas, customization options and bulk gifting enquiries from OfNeeds.`,
     keywords: clean(properties.ofneedsKeywords, 350),
     format, size: sizeLabel(file.size), created: iso(file.createdTime), modified,
     cover: file.thumbnailLink ? asset + 'cover' + (modified ? '?v=' + encodeURIComponent(modified) : '') : null,
     preview: format === 'PDF' ? asset + 'preview' : null,
     download: properties.ofneedsDownload === 'false' ? null : asset + 'download',
     featured: properties.ofneedsFeatured === 'true',
     indexable: originalDescription.length >= 75 && (format === 'PDF' || properties.ofneedsDownload !== 'false'),
     order: Number.isSafeInteger(rank) && rank >= 0 ? rank : 10000
    };
    files.set(file.id, {
     catalogue, fileId: file.id, parent: folder.id, ancestors: folder.ancestors, mimeType: file.mimeType, sourceName: file.name,
     hashes: [file.sha256Checksum, file.md5Checksum].filter((hash): hash is string => Boolean(hash)),
     sizeBytes: Number(file.size) || null,
     preferred: properties.ofneedsPreferred === 'true', supersedes: properties.ofneedsSupersedes
    });
   }
  } while (cursor);
  return folders;
 }

 while (pending.length) {
  const current = pending.splice(0, 5);
  const results = await Promise.all(current.map(scanFolder));
  pending = pending.concat(results.flat());
  if (seenFiles.size > 4000 || seen.size > 250) throw new DriveError(503, true);
 }
 const entries = [...files.values()];
 const canonicalByHash = new Map<string, DriveEntry>();
 for (const entry of entries.toSorted((a, b) => Number(b.preferred) - Number(a.preferred) ||
  Number(b.catalogue.indexable) - Number(a.catalogue.indexable) || Number(Boolean(b.catalogue.cover)) - Number(Boolean(a.catalogue.cover)) ||
  a.fileId.localeCompare(b.fileId))) {
  const same = entry.hashes.map(hash => canonicalByHash.get(entry.mimeType + ':' + hash)).find(Boolean);
  if (same) {
   entry.redirectsTo = same.catalogue.id;
   summary.duplicateContent++;
  }
  for (const hash of entry.hashes) canonicalByHash.set(entry.mimeType + ':' + hash, same ?? entry);
 }
 for (const entry of entries) {
  if (!entry.supersedes || entry.redirectsTo) continue;
  const older = files.get(entry.supersedes);
  if (!older || older.redirectsTo || !entry.catalogue.brand || older.catalogue.brand !== entry.catalogue.brand ||
      !older.catalogue.year || !entry.catalogue.year || entry.catalogue.year <= older.catalogue.year ||
      entry.catalogue.category !== older.catalogue.category) {
   summary.decisions.push({ id: entry.fileId, title: entry.sourceName, status: 'Replacement unverified', action: 'Keep editions separate' });
   continue;
  }
  older.redirectsTo = entry.catalogue.id;
  summary.replaced++;
 }
 const sameTitle = new Map<string, number>();
 const sameSize = new Map<string, number>();
 const comparisonKey = (entry: DriveEntry) => [entry.catalogue.brand, entry.catalogue.category, entry.catalogue.year, entry.mimeType].join(':');
 for (const entry of entries.filter(item => !item.redirectsTo)) {
  const root = comparisonKey(entry);
  const title = root + ':' + catalogueIdentity(entry.catalogue.title);
  sameTitle.set(title, (sameTitle.get(title) ?? 0) + 1);
  if (entry.catalogue.brand && entry.sizeBytes) {
   const size = root + ':' + entry.sizeBytes;
   sameSize.set(size, (sameSize.get(size) ?? 0) + 1);
  }
 }
 for (const entry of entries) {
  const root = comparisonKey(entry);
  const needsReview = !entry.redirectsTo && ((sameTitle.get(root + ':' + catalogueIdentity(entry.catalogue.title)) ?? 0) > 1 ||
   (sameSize.get(root + ':' + entry.sizeBytes) ?? 0) > 1);
  if (needsReview) summary.manualReview++;
  summary.decisions.push({ id: entry.fileId, title: entry.sourceName, status: entry.redirectsTo ? 'Archived' : 'Approved',
   action: entry.redirectsTo ? 'Redirect to retained catalogue' : needsReview ? 'Keep separate and review possible duplicate' : 'Publish or refresh',
   target: entry.redirectsTo ?? entry.catalogue.id });
 }
 report?.(summary);
 return entries;
}

export function createDriveCache(scan: () => Promise<DriveEntry[]>, interval: number, now = Date.now) {
 let entries: DriveEntry[] | undefined;
 let lastSuccess: number | null = null;
 let nextAttempt = 0;
 let lastAttempt = -Infinity;
 let failures = 0;
 let active: Promise<void> | undefined;

 function state() {
  const available = Boolean(entries);
  return {
   entries: available ? entries! : [],
   available,
   stale: available && failures > 0,
   lastSuccessfulSync: lastSuccess === null ? null : new Date(lastSuccess).toISOString(),
   nextAttempt: new Date(nextAttempt).toISOString()
  };
 }

 return {
  async read(force = false) {
   if (!active && (now() >= nextAttempt || force && now() - lastAttempt >= 15000)) {
    lastAttempt = now();
    active = scan().then(result => {
     entries = result;
     lastSuccess = now();
     failures = 0;
     nextAttempt = now() + interval;
    }).catch(() => {
     failures++;
     nextAttempt = now() + Math.min(interval, 30000 * 2 ** Math.min(failures - 1, 5));
    }).finally(() => { active = undefined; });
   }
   await active;
   return state();
  },
  status: state
 };
}
