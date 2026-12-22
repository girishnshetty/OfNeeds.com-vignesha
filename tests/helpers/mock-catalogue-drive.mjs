import { generateKeyPairSync } from 'node:crypto';

export const folderId = 'fixture-catalogue-root';
const teamFolder = 'fixture-puma-folder';
const kitFolder = 'fixture-onboarding-folder';
export const pdfId = 'fixture-puma-guide-pdf';
export const refreshToken = 'fixture-only-catalogue-refresh-token-2026';
const pdfMime = 'application/pdf';
const folderMime = 'application/vnd.google-apps.folder';

function makePdf() {
 const content = [
  'BT /F1 28 Tf 72 742 Td (OfNeeds PDF viewer test) Tj ET',
  'BT /F1 28 Tf 72 742 Td (Second catalogue page) Tj ET',
  'BT /F1 28 Tf 72 742 Td (Third catalogue page) Tj ET'
 ];
 const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Count 3 /Kids [4 0 R 6 0 R 8 0 R] >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ...content.flatMap((text, index) => [
   `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R >>`,
   `<< /Length ${text.length} >>\nstream\n${text}\nendstream`
  ])
 ];
 let result = '%PDF-1.4\n';
 const offsets = [0];
 for (const [i, object] of objects.entries()) {
  offsets.push(result.length);
  result += `${i + 1} 0 obj\n${object}\nendobj\n`;
 }
 const xref = result.length;
 result += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
 for (const offset of offsets.slice(1)) result += `${String(offset).padStart(10, '0')} 00000 n \n`;
 result += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
 return Buffer.from(result);
}
const pdf = makePdf();
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNukAAAAASUVORK5CYII=', 'base64');
const folder = (id, name, parent) => ({ id, name, mimeType: folderMime, parents: parent ? [parent] : [] });
const file = (id, name, parent, properties = {}) => ({
 id, name, mimeType: pdfMime, parents: [parent], size: String(pdf.length), createdTime: new Date().toISOString(),
 modifiedTime: '2026-12-16T07:00:00Z', thumbnailLink: 'https://lh3.googleusercontent.com/fixture-catalogue=s220',
 description: 'Apparel and welcome-kit examples for comparing team order sizes, garment choices, logo placement and delivery.',
 capabilities: { canDownload: true }, properties: { ofneedsVisible: 'true', ...properties }
});

export function installMockCatalogueDrive() {
 const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
 Object.assign(process.env, {
  GOOGLE_DRIVE_FOLDER_ID: folderId,
  GOOGLE_DRIVE_CLIENT_EMAIL: 'catalogue-fixture@example.invalid',
  GOOGLE_DRIVE_PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  GOOGLE_DRIVE_SYNC_SECONDS: '60',
  GOOGLE_DRIVE_REFRESH_TOKEN: refreshToken,
  LEAD_WEBHOOK_URL: '',
  LEAD_WEBHOOK_TOKEN: '',
  SEO_ENVIRONMENT: 'preview'
 });
 const files = new Map([
  folder(folderId, 'OfNeeds Published Catalogue'), folder(teamFolder, 'Puma', folderId),
  folder(kitFolder, 'Remote Team Kits', folderId),
  file(pdfId, 'Puma Corporate Apparel.pdf', teamFolder, { ofneedsFeatured: 'true', ofneedsKeywords: 'pique fleece' }),
  file('fixture-remote-kit-pdf', 'Remote Onboarding Collection.pdf', kitFolder, { ofneedsDownload: 'false' }),
  file('fixture-hidden-file-pdf', 'Wholesale Pricing.pdf', folderId, { ofneedsVisible: 'false' }),
  file('fixture-outside-file-pdf', 'Confidential Outside Folder.pdf', 'fixture-other-folder')
 ].map(record => [record.id, record]));
 const originalFetch = globalThis.fetch;
 const calls = [];
 globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input.toString());
  if (['drive.google.com', 'drive.usercontent.google.com'].includes(url.hostname)) {
   const headers = new Headers(init?.headers);
   if (headers.has('Authorization') || headers.has('Cookie')) return new Response(null, { status: 400 });
   if (url.hostname === 'drive.google.com') {
    const target = new URL('https://drive.usercontent.google.com/download');
    target.searchParams.set('id', url.searchParams.get('id') || '');
    return Response.redirect(target);
   }
   if (url.searchParams.get('id') !== '12gaCJDUtipdnI8JX-D3Prd5JvGz9oqn2') {
    return new Response('<title>Google Drive warning</title>', { headers: { 'Content-Type': 'text/html' } });
   }
   if (headers.get('Range') === 'bytes=0-7') {
    return new Response(pdf.subarray(0, 8), { status: 206, headers: {
     'Content-Type': 'application/octet-stream', 'Content-Range': `bytes 0-7/${pdf.length}`, 'Accept-Ranges': 'bytes'
    } });
   }
   return new Response(pdf, { headers: { 'Content-Type': 'application/octet-stream' } });
  }
  if (url.hostname === 'oauth2.googleapis.com') {
   const assertion = new URLSearchParams(init?.body).get('assertion');
   const payload = JSON.parse(Buffer.from(assertion.split('.')[1], 'base64url'));
   if (payload.aud !== url.href || payload.scope !== 'https://www.googleapis.com/auth/drive.readonly') return new Response(null, { status: 400 });
   return Response.json({ access_token: 'mock-drive-access', expires_in: 3600 });
  }
  if (!['www.googleapis.com', 'lh3.googleusercontent.com'].includes(url.hostname)) return originalFetch(input, init);
  const headers = new Headers(init?.headers);
  if (headers.get('Authorization') !== 'Bearer mock-drive-access') return new Response(null, { status: 401 });
  calls.push(url.href);
  if (url.hostname === 'lh3.googleusercontent.com') return new Response(png, { headers: { 'Content-Type': 'image/png' } });
  if (url.pathname === '/drive/v3/files') {
   const parent = /^'([^']+)' in parents/.exec(url.searchParams.get('q') || '')?.[1];
   const children = [...files.values()].filter(item => item.parents.includes(parent));
   if (parent === folderId && !url.searchParams.has('pageToken')) return Response.json({ files: children.slice(0, 1), nextPageToken: 'second' });
   return Response.json({ files: parent === folderId ? children.slice(1) : children });
  }
  const record = files.get(url.pathname.split('/').at(-1));
  if (!record) return new Response(null, { status: 404 });
  if (url.searchParams.get('alt') !== 'media') return Response.json(record);
  const headersOut = { 'Content-Type': pdfMime, 'Accept-Ranges': 'bytes' };
  const range = /^bytes=(\d+)-(\d*)$/.exec(headers.get('Range') || '');
  if (range) {
   const from = Number(range[1]);
   const to = Math.min(range[2] ? Number(range[2]) : pdf.length - 1, pdf.length - 1);
   if (from > to) return new Response(null, { status: 416 });
   return new Response(pdf.subarray(from, to + 1), { status: 206, headers: { ...headersOut, 'Content-Range': `bytes ${from}-${to}/${pdf.length}`, 'Content-Length': String(to - from + 1) } });
  }
  return new Response(pdf, { headers: { ...headersOut, 'Content-Length': String(pdf.length) } });
 };
 return { files, calls, restore: () => { globalThis.fetch = originalFetch; } };
}
