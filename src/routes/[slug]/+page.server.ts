import { matchesCatalogueCategory } from '$lib/catalogue-library';
import { catalogueGroupsFor } from '$lib/data/catalogues';
import { readCatalogueLibrary } from '$lib/server/catalogue-library';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
 const groups = catalogueGroupsFor(params.slug);
 if (!groups.length) return { catalogueSelections: [] };
 const { items } = await readCatalogueLibrary();
 const available = items.filter(item => item.preview || item.download);
 return {
  catalogueSelections: groups.flatMap(group => {
   const options = available.filter(item => matchesCatalogueCategory(item, group));
   const catalogue = options.find(item => item.cover && item.featured) ?? options.find(item => item.cover) ?? options[0];
   return catalogue ? [{ group, catalogue }] : [];
  })
 };
};
