export const PRODUCT_PAGE_SIZE = 8;

const listingParameters: Record<string, readonly string[]> = {
 '/products': ['q', 'search', 'category', 'budget', 'brand', 'occasion', 'sort'],
 '/catalogues': ['q', 'search', 'category', 'brand', 'format', 'sort', 'availability', 'year', 'recent'],
 '/gift-cards': ['q', 'search', 'category', 'brand', 'sort', 'min', 'max'],
 '/contact': ['catalogue', 'catalogueId', 'brand', 'collection', 'budget', 'interest', 'kitBrief'],
};

export function hasSearchOrFilter(url: URL) {
 return listingParameters[url.pathname]?.some(key => Boolean(url.searchParams.get(key)?.trim())) ?? false;
}

export function validProductPage(url: URL, productCount: number, pageSize: number) {
 if (url.pathname !== '/products' || hasSearchOrFilter(url)) return null;
 const value = url.searchParams.get('page');
 if (value === null || !/^[1-9]\d{0,5}$/.test(value)) return null;
 const number = Number(value);
 return number <= Math.ceil(productCount / pageSize) ? number : null;
}

export function canIndexPage(url: URL, productCount: number, pageSize: number) {
 return url.pathname !== '/workspace' &&
  !url.pathname.startsWith('/admin/') &&
  !hasSearchOrFilter(url) &&
  (url.pathname !== '/products' || !url.searchParams.has('page') || validProductPage(url, productCount, pageSize) !== null);
}
