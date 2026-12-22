import { writable } from 'svelte/store';
import { quote } from './quote';
export const quoteDialog = writable({ open: false });
export function openQuote(productId?: string, quantity = 1) {
 if (productId) quote.add(productId, quantity);
 quoteDialog.set({ open: true });
}
export const closeQuote = () => quoteDialog.set({ open: false });
