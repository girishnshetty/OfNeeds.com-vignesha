import type { Product } from './data/product-types';

export const occasions = [
 { id: 'onboarding', label: 'Employee onboarding', ids: ['welcome-kit-1','welcome-kit-2','t-shirts','notebooks','backpacks','steel-sipper-bottle'] },
 { id: 'recognition', label: 'Employee recognition', ids: ['trophies','jackets','notebooks','steel-sipper-bottle'] },
 { id: 'client', label: 'Client appreciation', ids: ['welcome-kit-2','notebooks','steel-sipper-bottle'] },
 { id: 'events', label: 'Events & conferences', ids: ['t-shirts','caps','reusable-tote-bag','notebooks','steel-sipper-bottle'] },
 { id: 'festive', label: 'Festive gifting', ids: ['welcome-kit-1','welcome-kit-2','notebooks','steel-sipper-bottle'] }
] as const;
const aliases: Record<string,string> = {
 't-shirts': 'tshirt tshirts t shirt tee tees polo polos apparel clothing uniform uniforms',
 notebooks: 'diary diaries journal journals stationery notebook pen writing',
 caps: 'cap hat hats apparel clothing', trophies: 'trophy award awards recognition',
 'steel-sipper-bottle': 'bottle bottles drinkware sipper flask flasks water',
 jackets: 'jacket outerwear apparel clothing uniform uniforms',
 'reusable-tote-bag': 'tote totes bag bags eco reusable', backpacks: 'backpack rucksack bag bags',
 'welcome-kit-1': 'welcome onboarding joinee starter kit kits gift gifts package 599',
 'welcome-kit-2': 'welcome onboarding joinee executive kit kits gift gifts package 1099'
};
export function normalizeSearch(value: string) {
 return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
export function searchProducts(products: Product[], query: string): Product[] {
 const tokens = normalizeSearch(query.slice(0,100)).split(/\s+/).filter(Boolean);
 if (!tokens.length) return products;
 return products.map((product,index) => {
  const name = normalizeSearch(product.name);
  const indexText = normalizeSearch([product.name,product.category,product.description,product.brand??'',aliases[product.id]??''].join(' '));
  return {product,index,match:tokens.every(token=>indexText.includes(token)),score:tokens.reduce((score,token)=>score+(name.startsWith(token)?3:name.includes(token)?2:0),0)};
 }).filter(item=>item.match).sort((a,b)=>b.score-a.score||a.index-b.index).map(item=>item.product);
}
export function matchesOccasion(id: string, occasion: string) {
 const group = occasions.find(item=>item.id===occasion);
 return !group || (group.ids as readonly string[]).includes(id);
}
export function normalizeComparison(value: unknown, validIds: readonly string[]) {
 return Array.isArray(value)?[...new Set(value.filter((id): id is string=>typeof id==='string'&&validIds.includes(id)))].slice(0,3):[];
}
export function planningBudget(quantity: number, perRecipient: number): number | null {
 return Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=1000000&&Number.isFinite(perRecipient)&&perRecipient>=1&&perRecipient<=100000000?Math.round(quantity*perRecipient*100)/100:null;
}
export function recommendProducts(products: Product[], occasion: string, perRecipient: number) {
 return products.filter(product=>matchesOccasion(product.id,occasion)&&(!product.priceVerified||product.price===null||product.price<=perRecipient))
  .toSorted((a,b)=>Number(b.priceVerified)-Number(a.priceVerified)).slice(0,3);
}
