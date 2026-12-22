import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const token = process.env.GOOGLE_DRIVE_REFRESH_TOKEN?.trim() ?? '';
if (token.length < 32) throw new Error('Set GOOGLE_DRIVE_REFRESH_TOKEN in the private environment shared with the running server.');

const origin = new URL(process.env.CATALOGUE_SYNC_ORIGIN || 'http://127.0.0.1:5175');
const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname);
if (origin.username || origin.password || (origin.protocol !== 'https:' && (!loopback || origin.protocol !== 'http:'))) {
 throw new Error('Catalogue sync requires a loopback server or HTTPS.');
}
const url = new URL('/api/admin/catalogues', origin);
const dryRun = process.argv.includes('--dry-run');
if (dryRun) url.searchParams.set('mode', 'dry-run');
const response = await fetch(url, {
 method: 'POST', headers: { Authorization: 'Bearer ' + token },
 redirect: 'error', signal: AbortSignal.timeout(30000)
});
if (!response.ok) throw new Error('Catalogue sync returned HTTP ' + response.status + '. Confirm the server configuration, credentials and folder access.');
const result = await response.json();
if (!dryRun) {
 console.log(JSON.stringify(result, null, 2));
} else {
 const file = resolve(process.env.CATALOGUE_SYNC_CSV || '.tmp/catalogue-comparison.csv');
 const escape = value => {
  const text = String(value ?? '');
  return '"' + (/^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"';
 };
 const csv = [['Catalogue', 'Previous status', 'New status', 'Action taken'], ...result.rows.map(row =>
  [row.catalogue, row.previousStatus, row.newStatus, row.action])].map(row => row.map(escape).join(',')).join('\n') + '\n';
 await mkdir(dirname(file), { recursive: true });
 await writeFile(file, csv);
 const { rows, redirects, ...summary } = result;
 console.log(JSON.stringify({ ...summary, csv: file }, null, 2));
}
