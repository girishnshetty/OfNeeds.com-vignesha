import files from './catalogues.json';
import review from './catalogue-review.json';
import { catalogueBrand } from '../catalogue-library';
export const catalogueLastChecked = review.remoteMetadataLastCheckedAt;
export const catalogueSizeMB = (size: string | null) => { const amount = parseFloat(size || '0') || 0; return /KB/i.test(size || '') ? amount / 1024 : /GB/i.test(size || '') ? amount * 1024 : /MB/i.test(size || '') ? amount : amount / (1024 * 1024); };
export function displayCatalogueName(name: string) {
 const clean = name.replace(/(\.(pdf|pptx))+$/i, '').replace(/_/g, ' ')
  .replace(/(?:\s*\(\d+\)|[\s-]+(?:copy|final|updated|upd|compressed))+\s*$/i, '')
  .replace(/\b(catalog|catlogue|catalouge|catlogs?)\b/gi, 'Catalogue').replace(/\s+/g, ' ').trim();
 const brand = catalogueBrand(clean);
 if (brand && /^(van\s?heusen|allen\s?solly|reebok(?:\s+(?:upd|updated|catalogue))*)$/i.test(clean)) {
  return brand + ' Corporate Collection';
 }
 if (/^milton steel drinkware$/i.test(clean)) return 'Milton Steel Drinkware Collection';
 const ecoEdition = /^UG Eco Gift Sets?[\s-]+(20\d{2})$/i.exec(clean);
 if (ecoEdition) return 'UG Eco-Friendly Gift Sets ' + ecoEdition[1];
 return clean;
}
export const catalogues = files.map((file) => ({ ...file, sourceName: file.name, displayName: displayCatalogueName(file.name), edition: file.name.match(/20\d{2}/)?.[0] ?? null, sizeMB: catalogueSizeMB(file.size), status: file.available ? 'downloadable' as const : 'request-copy' as const, lastCheckedAt: catalogueLastChecked }));
export const catalogueFolderUrl = 'https://drive.google.com/drive/folders/1mO-eeV-4dVE-8AUtDQOuJI80twGfsw7r';
export const catalogueCategories = ['All', 'Apparel', 'Drinkware', 'Bags', 'Tech & Gadgets', 'Notebooks', 'Pens', 'Accessories', 'Home & Appliances', 'Footwear', 'Food & Hampers', 'Gift Sets', 'Eco Gift Sets', 'General Gifting'];
const seen = new Set<string>();
const possibleDuplicates: readonly { ids: readonly string[] }[] = review.possibleDuplicates;
export const catalogueCollections = catalogues.flatMap((file) => {
 if (seen.has(file.id)) return [];
 const group = possibleDuplicates.find((group) => group.ids.includes(file.id));
 const sources = group ? catalogues.filter((item) => group.ids.includes(item.id)) : [file];
 sources.forEach((source) => seen.add(source.id));
 return [{ ...file, sources, displayName: group ? file.displayName.replace(/\s*\(1\)/, '').replace(/Catalog1/i, 'Catalog') : file.displayName, possibleDuplicate: !!group }];
});
const groupsBySlug: Record<string, string[]> = {
 'corporate-apparel': ['Apparel'], 'customized-t-shirts': ['Apparel'],
 'corporate-drinkware': ['Drinkware'], 'customized-water-bottles': ['Drinkware'], 'corporate-mugs': ['Drinkware'], 'corporate-tumblers': ['Drinkware'],
 'corporate-backpacks': ['Bags'], 'corporate-diaries': ['Notebooks', 'Pens'], 'customized-pens': ['Pens'],
 'eco-friendly-corporate-gifts': ['Eco Gift Sets'], 'tech-corporate-gifts': ['Tech & Gadgets', 'Accessories'],
 'corporate-gifts-for-clients': ['Gift Sets', 'Food & Hampers', 'Tech & Gadgets'], 'premium-corporate-gifts': ['Gift Sets', 'Food & Hampers', 'Tech & Gadgets']
};
export const catalogueGroupsFor = (slug: string): string[] => {
 if (groupsBySlug[slug]) return groupsBySlug[slug];
 if (['corporate-gift-hampers','diwali-corporate-gifts','christmas-gifts','new-year-corporate-gifts'].includes(slug)) return ['Gift Sets', 'Food & Hampers', 'Eco Gift Sets'];
 if (['employee-welcome-kits-bangalore','custom-gift-sets','employee-recognition-gifts'].includes(slug)) return ['Gift Sets','Eco Gift Sets'];
 if (['corporate-gifting-bangalore','event-merchandise','corporate-gifts','branded-merchandise','hr-procurement-gifting','corporate-gifts-under-500','corporate-gifts-under-1000','corporate-gifts-under-2000'].includes(slug)) return ['Drinkware','Bags','Notebooks','Tech & Gadgets'];
 return [];
};
export const catalogueForCategory = (category: string) => catalogues.find(file => file.category === category && file.available && file.hasCover && file.name.startsWith('UG ')) ?? catalogues.find(file => file.category === category && file.available && file.hasCover) ?? catalogues.find(file => file.category === category && file.available);
