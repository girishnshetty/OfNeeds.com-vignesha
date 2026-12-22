import { readCatalogueLibrary } from '$lib/server/catalogue-library';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders, url }) => {
 setHeaders({ 'Cache-Control': 'no-store' });
 const { items, source, stale, syncUnavailable, lastSuccessfulSync } = await readCatalogueLibrary();
 return { items, source, stale, syncUnavailable, lastSuccessfulSync,
  query: (url.searchParams.get('q') ?? '').trim().slice(0, 150), recentSince: new Date(Date.now() - 21 * 86400000).toISOString() };
};
