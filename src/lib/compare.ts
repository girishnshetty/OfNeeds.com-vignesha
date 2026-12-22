import {writable} from 'svelte/store';
import {productSelections} from './data/products';
import {normalizeComparison} from './discovery';
const state=writable<string[]>([]);
const key='ofneeds-compare-v1';let loaded=false;
const validIds=productSelections.map(item=>item.id);
export const compareMessage=writable('');
export const compare={
 subscribe:state.subscribe,
 load(){if(loaded||typeof window==='undefined')return;loaded=true;try{state.set(normalizeComparison(JSON.parse(sessionStorage.getItem(key)||'[]'),validIds));}catch{compareMessage.set('Comparison is available for this page visit; browser storage is unavailable.');}},
 toggle(id:string){if(!validIds.includes(id))return;this.load();state.update(items=>{if(!items.includes(id)&&items.length===3){compareMessage.set('Compare up to three products. Remove one to add another.');return items;}const next=items.includes(id)?items.filter(item=>item!==id):[...items,id];try{sessionStorage.setItem(key,JSON.stringify(next));}catch{/* In-memory comparison still works. */}compareMessage.set(next.includes(id)?'Product added to comparison.':'Product removed from comparison.');return next;});},
 clear(){state.set([]);try{sessionStorage.removeItem(key);}catch{/* In-memory comparison still works. */}compareMessage.set('Comparison cleared.');}
};
