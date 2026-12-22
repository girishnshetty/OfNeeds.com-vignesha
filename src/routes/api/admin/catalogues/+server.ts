import { json } from '@sveltejs/kit';
import { catalogueAdminAuthorized, catalogueAdminStatus, catalogueDryRun } from '$lib/server/catalogue-library';
import type { RequestHandler } from './$types';

function reply(value: object, status = 200) {
 return json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

export const GET: RequestHandler = async ({ request }) => {
 if (!catalogueAdminAuthorized(request)) return reply({ error: 'Not found' }, 404);
 return reply(await catalogueAdminStatus());
};

export const POST: RequestHandler = async ({ request, url }) => {
 if (!catalogueAdminAuthorized(request)) return reply({ error: 'Not found' }, 404);
 if (url.searchParams.get('mode') === 'dry-run') {
  try { return reply(await catalogueDryRun()); }
  catch { return reply({ error: 'No complete Drive inventory was available for this dry run' }, 503); }
 }
 const status = await catalogueAdminStatus(true);
 return reply(status, status.available && !status.stale ? 200 : 503);
};
