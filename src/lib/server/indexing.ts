import { canIndexPage, PRODUCT_PAGE_SIZE, validProductPage } from '../seo-url';
import { productSelections } from '../data/products';

// Preview builds keep production canonical URLs while remaining non-indexable.
// An explicit preview setting wins even when a production hostname is used.
export function isIndexable(hostname: string, development: boolean, environment?: string) {
 return !development && environment !== 'preview' && hostname === 'www.ofneeds.com';
}

export const isPublicSeoUrl = (url: URL) => canIndexPage(url, productSelections.length, PRODUCT_PAGE_SIZE);
export const productPaginationNumber = (url: URL) => validProductPage(url, productSelections.length, PRODUCT_PAGE_SIZE);
