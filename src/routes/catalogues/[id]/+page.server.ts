import { error, redirect } from '@sveltejs/kit';
import { cataloguePath } from '$lib/catalogue-library';
import { readCatalogueLibrary } from '$lib/server/catalogue-library';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, setHeaders }) => {
 if (!/^(?:drive|archive)-[a-f0-9]{28}$/.test(params.id)) error(404, 'Catalogue not found');
 setHeaders({ 'Cache-Control': 'no-store' });
 const library = await readCatalogueLibrary();
 const destination = library.redirects.get(params.id);
 if (destination) redirect(301, cataloguePath(destination));
 const catalogue = library.items.find(item => item.id === params.id);
 if (!catalogue && library.syncUnavailable && params.id.startsWith('drive-')) error(503, 'The catalogue library is temporarily unavailable');
 if (!catalogue) error(404, 'Catalogue not found');
 const browsable = library.items.filter(item => item.preview || item.download);
 const index = browsable.findIndex(item => item.id === catalogue.id);
 const sharedDescription = catalogue.indexable && browsable.some(item =>
  item.id !== catalogue.id && item.indexable && item.description === catalogue.description
 );
 return {
  catalogue,
  seoDescription: sharedDescription ? catalogue.title + '. ' + catalogue.description : catalogue.description,
  previous: index > 0 ? { id: browsable[index - 1].id, title: browsable[index - 1].title } : null,
  next: index >= 0 && index < browsable.length - 1 ? { id: browsable[index + 1].id, title: browsable[index + 1].title } : null
 };
};
