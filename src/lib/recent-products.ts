import { writable } from 'svelte/store';
import { productFor } from './data/products';
const key='ofneeds-recent-products-v1';
export const recentProducts=writable<string[]>([]);
export function rememberProduct(id:string){
 if(typeof window==='undefined'||!productFor(id))return;
 let ids:string[]=[];
 try{const raw:unknown=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(raw))ids=raw.filter((v):v is string=>typeof v==='string'&&Boolean(productFor(v)));}catch{/* Browsing still works when storage is unavailable. */}
 const next=[id,...ids.filter(v=>v!==id)].slice(0,6);recentProducts.set(next);
 try{sessionStorage.setItem(key,JSON.stringify(next));}catch{/* No contact data is stored. */}
}
