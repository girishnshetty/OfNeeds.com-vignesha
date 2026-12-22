import { findCatalogues } from '$lib/catalogue-library';
import { readCatalogueLibrary } from '$lib/server/catalogue-library';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
 const { items } = await readCatalogueLibrary();
 const available = items.filter(item => item.preview || item.download);
 return {
  latestCatalogues: findCatalogues(available, '', '', '', '', 'featured').slice(0, 6),
  recentSince: new Date(Date.now() - 21 * 86400000).toISOString()
 };
};
