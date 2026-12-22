export interface Catalogue {
 id: string;
 title: string;
 category: string;
 categoryAliases: string[];
 categories?: string[];
 year?: number | null;
 edition?: string | null;
 brand: string;
 description: string;
 keywords: string;
 format: 'PDF' | 'PPTX';
 size: string | null;
 created: string | null;
 modified: string | null;
 cover: string | null;
 preview: string | null;
 sourcePreview?: string | null;
 download: string | null;
 featured: boolean;
 order: number;
 indexable: boolean;
 copies?: { title: string; preview: string; download: string; size: string | null }[];
}

export const catalogueHeading = 'Explore Our Corporate Gifting Catalogues';
export const catalogueDescription = 'Discover our extensive collection of premium corporate gifts, branded apparel, employee welcome kits, promotional merchandise and customized gifting solutions.';
export const cataloguePath = (id: string) => `/catalogues/${id}` as const;
export const isCatalogueId = (id: string) => /^(?:drive|archive)-[a-f0-9]{28}$/.test(id);
export const catalogueQuotePath = (title: string, id?: string) =>
 `/contact?catalogue=${encodeURIComponent(title)}${id ? '&catalogueId=' + encodeURIComponent(id) : ''}&interest=catalogue-quote#detailed-quote` as const;
export const catalogueEnquiry = (item: Pick<Catalogue, 'id' | 'title'>, origin: string) =>
 'Hi OfNeeds, I am interested in the ' + item.title + '. Please share the corporate pricing, minimum order quantity, branding options and delivery timeline.\n' + origin + cataloguePath(item.id);

export function catalogueDrivePreview(link: string | null) {
 if (!link) return null;
 try {
  const url = new URL(link);
  if (url.origin !== 'https://drive.google.com' || url.username || url.password) return null;
  const file = /^\/file\/d\/([A-Za-z0-9_-]{8,180})\/(?:view|preview)\/?$/.exec(url.pathname);
  if (!file) return null;
  const preview = new URL('/file/d/' + file[1] + '/preview', url.origin);
  const resourceKey = url.searchParams.get('resourcekey');
  if (resourceKey) preview.searchParams.set('resourcekey', resourceKey);
  return preview.href;
 } catch {
  return null;
 }
}

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()
 .replace(/\bt[\s-]*shirts?\b/g, 'tshirt')
 .replace(/\b(?:catalogue|catalog|catlogue|catalouge|catlog)s?\b/g, 'catalogue')
 .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const contains = (text: string, term: string) => ` ${text} `.includes(` ${normalize(term)} `);
const brands = [
 ['Rare Rabbit'], ['Puma'], ['Adidas'], ['Reebok'], ['Allen Solly', 'Allensolly'],
 ['US Polo Assn.', 'U.S. Polo Assn.', 'USPA', 'U S Polo', 'US Polo'], ['Van Heusen', 'Vanheusen'],
 ['Monte Carlo'], ['HRX'], ['Alcis'], ['Toburo'], ['1905'], ['Marks & Spencer', 'Marks and Spencer', 'M&S'],
 ['Scott'], ['Snitch'], ['Milton'], ['Eureka Forbes'], ['Notty Nuts'], ['Goblin'], ['UG'],
 ['Cello'], ['Borosil'], ['Prestige'], ['Wildcraft'], ['Safari'], ['Skybags'], ['American Tourister'],
 ['Philips'], ['Noise'], ['boAt'], ['Portronics'], ['Zebronics'], ['Cross'], ['Parker'], ['Unibic']
] as const;
const categoryTerms = [
 ['Branded Apparel', 'apparel', 'clothing', 'lookbook', 'uniform'],
 ['T-Shirts & Polo T-Shirts', 'polo', 't shirt', 'tees'],
 ['Jackets & Hoodies', 'jacket', 'jackets', 'hoodie', 'hoodies', 'sweatshirt', 'sweatshirts', 'fleece'],
 ['Bags & Backpacks', 'bags', 'backpack', 'backpacks', 'laptop bag', 'laptop bags', 'laptop backpacks'],
 ['Travel & Trolley Bags', 'travel', 'trolley', 'trolleys', 'luggage', 'suitcases'],
 ['Bottles & Drinkware', 'bottle', 'bottles', 'drinkware', 'tumblers', 'steel drinkware'],
 ['Mugs & Sippers', 'mug', 'mugs', 'sipper', 'sippers', 'coffee cup'],
 ['Pens & Writing Instruments', 'pens', 'pen', 'writing instruments', 'stationery'],
 ['Diaries & Notebooks', 'notebook', 'notebooks', 'diaries', 'diary', 'planner'],
 ['Employee Welcome Kits', 'welcome kits', 'welcome kit', 'onboarding', 'new joinee', 'joining kits'],
 ['Corporate Gift Sets', 'gift sets', 'gift set', 'giftset', 'corporate kit', 'corporate gifts sets'],
 ['Electronics & Gadgets', 'tech gadgets', 'tech', 'technology', 'electronics', 'gadgets', 'power banks'],
 ['Audio & Accessories', 'headphones', 'audio', 'earbuds', 'speakers', 'earphones'],
 ['Home & Kitchen Appliances', 'home appliances', 'home', 'kitchen', 'appliances', 'cookware'],
 ['Lunch Boxes', 'lunch box', 'lunch boxes', 'lunchbox', 'tiffin', 'tiffins'],
 ['Eco-Friendly Gifts', 'eco gift sets', 'eco gift set', 'eco friendly', 'sustainable', 'bamboo'],
 ['Trophies & Awards', 'trophies', 'trophy', 'awards'],
 ['Desk Accessories', 'desk accessories', 'desktop accessories', 'desk organizer', 'desk organiser'],
 ['Keychains & Cardholders', 'keychains', 'keychain', 'cardholders', 'cardholder', 'key rings'],
 ['Festive & Diwali Gifts', 'festive', 'diwali', 'new year', 'christmas'],
 ['Food & Gourmet Hampers', 'food', 'hampers', 'gourmet', 'snacks', 'nuts', 'chocolates'],
 ['Premium & Luxury Gifts', 'premium gifts', 'luxury gifts', 'premium gift sets'],
 ['Other Corporate Gifts']
] as const;
export const catalogueCategoryNames = categoryTerms.map(([name]) => name);
const lastCategory = 'Other Corporate Gifts';
const apparelBrands = new Set(brands.slice(0, 15).map(([brand]) => brand as string));

export function catalogueBrand(value: string) {
 const text = normalize(value);
 return brands.find(aliases => aliases.some(alias => contains(text, alias)))?.[0] ?? '';
}

export function catalogueCategoriesFor(...sources: string[]): string[] {
 const values = sources.map(normalize);
 const found = categoryTerms.filter(aliases => aliases.some(term => values.some(value => contains(value, term))))
  .map(([name]) => name as string);
 if (!found.length && sources.some(value => apparelBrands.has(catalogueBrand(value)))) return ['Branded Apparel'];
 return found.length ? found : [lastCategory];
}

export function catalogueCategory(folders: string[], title: string) {
 return catalogueCategoriesFor(folders.at(-1) ?? '', title)[0];
}

export function catalogueYear(...values: string[]) {
 const years = new Set(values.flatMap(value => [...value.matchAll(/\b20[0-9]{2}\b/g)].map(match => Number(match[0]))));
 return years.size === 1 ? [...years][0] : null;
}

export function catalogueIdentity(title: string) {
 return normalize(title).split(' ').filter(word => !['catalogue', 'copy', 'final', 'updated', 'upd', 'compressed'].includes(word))
  .sort().join(' ');
}

const productCategoryLinks: Record<string, string> = {
 'Branded Apparel': '/corporate-apparel',
 'T-Shirts & Polo T-Shirts': '/customized-t-shirts',
 'Jackets & Hoodies': '/customized-jackets',
 'Employee Welcome Kits': '/employee-welcome-kits-bangalore',
 'Diaries & Notebooks': '/corporate-diaries',
 'Pens & Writing Instruments': '/customized-pens',
 'Bottles & Drinkware': '/corporate-drinkware',
 'Mugs & Sippers': '/corporate-mugs',
 'Bags & Backpacks': '/corporate-backpacks',
 'Travel & Trolley Bags': '/corporate-backpacks',
 'Corporate Gift Sets': '/custom-gift-sets',
 'Trophies & Awards': '/corporate-trophies',
 'Electronics & Gadgets': '/tech-corporate-gifts',
 'Audio & Accessories': '/tech-corporate-gifts',
 'Festive & Diwali Gifts': '/corporate-gift-hampers',
 'Eco-Friendly Gifts': '/eco-friendly-corporate-gifts',
 'Food & Gourmet Hampers': '/corporate-gift-hampers',
 'Premium & Luxury Gifts': '/premium-corporate-gifts'
};
export const productCategoryFor = (category: string) => productCategoryLinks[category] ?? '/corporate-gifts';

export const matchesCatalogueCategory = (item: Catalogue, category: string) =>
 !category || category === 'All' || item.category === category || item.categoryAliases.includes(category) ||
 (item.categories ?? [item.category]).some(value => catalogueCategoriesFor(category).includes(value));

export function findCatalogues(items: Catalogue[], query: string, category: string, brand: string, format: string, sort: string) {
 const terms = normalize(query.slice(0, 150)).split(' ').filter(Boolean);
 return items.filter(item => {
  if (!matchesCatalogueCategory(item, category) || (brand && item.brand !== brand) || (format && item.format !== format)) return false;
  const text = normalize(['catalogue', item.title, item.brand, item.category, item.year ?? '', item.edition ?? '', item.description, item.keywords,
   ...(item.categories ?? []), ...item.categoryAliases].join(' '));
  return terms.every(term => text.includes(term));
 }).toSorted((a, b) => {
  if (sort === 'latest') return (b.created ?? '').localeCompare(a.created ?? '') || a.title.localeCompare(b.title);
  if (sort === 'updated') return (b.modified ?? '').localeCompare(a.modified ?? '') || a.title.localeCompare(b.title);
  if (sort === 'brand-asc' || sort === 'brand-desc') {
   if (Boolean(a.brand) !== Boolean(b.brand)) return Number(Boolean(b.brand)) - Number(Boolean(a.brand));
   return (sort === 'brand-desc' ? -1 : 1) * a.brand.localeCompare(b.brand) || a.title.localeCompare(b.title);
  }
  if (sort === 'name') return a.title.localeCompare(b.title);
  return Number(b.featured) - Number(a.featured) || a.order - b.order || (b.modified ?? '').localeCompare(a.modified ?? '') || a.title.localeCompare(b.title);
 });
}

export function catalogueDate(value: string | null) {
 return value ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(value)) : '';
}

export function isNewCatalogue(item: Catalogue, recentSince: string) {
 return Boolean(item.created && item.created >= recentSince);
}
