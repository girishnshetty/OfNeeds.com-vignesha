import { catalogueMedia, readCatalogueLibrary } from '$lib/server/catalogue-library';
import { publicCataloguePdf } from '$lib/server/public-catalogue-pdf';
import { cataloguePath } from '$lib/catalogue-library';
import { DriveError, pdfMime, presentationMime } from '$lib/server/drive-client';
import type { RequestHandler } from './$types';

const noStore = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const coverTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const singleRange = /^bytes=(?:\d{1,14}-\d{0,14}|-\d{1,14})$/;

export const GET: RequestHandler = async ({ params, request }) => {
 const range = request.headers.get('range') || undefined;
 if (range && !singleRange.test(range)) return new Response('Range not supported', { status: 416, headers: noStore });
 if (/^archive-[a-f0-9]{28}$/.test(params.id)) {
  if (params.kind !== 'preview') return new Response('Catalogue media unavailable', { status: 404, headers: noStore });
  const { items, redirects } = await readCatalogueLibrary();
  const destination = redirects.get(params.id);
  if (destination) return new Response(null, {
   status: 301, headers: { ...noStore, Location: cataloguePath(destination) + '/media/preview' }
  });
  const catalogue = items.find(item => item.id === params.id);
  if (catalogue?.format !== 'PDF' || !catalogue.sourcePreview || !catalogue.download) {
   return new Response('Catalogue PDF unavailable', { status: 404, headers: noStore });
  }
  return publicCataloguePdf(catalogue.download, range, request.signal);
 }
 try {
  const { response, entry } = await catalogueMedia(params.id, params.kind, range, request.signal);
  const cover = params.kind === 'cover';
  const upstreamType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() || '';
  if (cover ? !coverTypes.has(upstreamType) : ![pdfMime, presentationMime, 'application/octet-stream'].includes(upstreamType)) {
   await response.body?.cancel();
   return new Response('Catalogue media unavailable', { status: 502, headers: noStore });
  }
  const headers = new Headers(noStore);
  if (cover && entry.catalogue.indexable) headers.delete('X-Robots-Tag');
  headers.set('Content-Type', cover ? upstreamType : entry.mimeType);
  for (const key of ['content-length', 'content-range', 'accept-ranges']) {
   const value = response.headers.get(key);
   if (value) headers.set(key, value);
  }
  if (!cover) {
   const extension = entry.catalogue.format === 'PDF' ? 'pdf' : 'pptx';
   const filename = encodeURIComponent(entry.catalogue.title.toWellFormed()).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16));
   const mode = params.kind === 'download' ? 'attachment' : 'inline';
   headers.set('Content-Disposition', `${mode}; filename="catalogue.${extension}"; filename*=UTF-8''${filename}.${extension}`);
  }
  return new Response(response.body, { status: response.status, headers });
 } catch (cause) {
  const status = cause instanceof DriveError && !cause.transient ? (cause.status === 416 ? 416 : 404) : 503;
  return new Response('Catalogue media unavailable', { status, headers: noStore });
 }
};
