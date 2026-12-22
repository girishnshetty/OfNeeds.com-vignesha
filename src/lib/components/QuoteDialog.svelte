<script lang="ts">
 import { resolve } from '$app/paths';
 import { quoteDialog,closeQuote } from '$lib/quote-dialog';
 import { quote } from '$lib/quote';
 import { productFor } from '$lib/data/products';
 import Icon from './Icon.svelte';
 let dialog=$state<HTMLDialogElement>();
 $effect(()=>{if($quoteDialog.open){dialog?.showModal();}else{dialog?.close();}});
</script>
<dialog class="quote-popup" bind:this={dialog} onclose={closeQuote} aria-label="Quick OfNeeds enquiry">
 <div class="quote-popup-top"><div><p class="eyebrow">Let’s make it yours</p><h2>Quick WhatsApp Enquiry</h2></div><button type="button" class="icon-button" aria-label="Close quote popup" onclick={closeQuote}><Icon name="close"/></button></div>
 {#if $quote.length}<div class="popup-shortlist"><strong>Your enquiry shortlist</strong><ul>{#each $quote as item (item.id)}<li>{productFor(item.id)?.name}<span>Qty {item.quantity}</span></li>{/each}</ul></div>{/if}
 {#if $quoteDialog.open}{#await import('./QuickEnquiry.svelte')}<p role="status">Loading enquiry options…</p>{:then module}<module.default idPrefix="popup"/>{:catch}<p>Enquiry options could not load. Please use the detailed enquiry link below.</p>{/await}{/if}
 <a class="popup-detailed-link" href={resolve('/contact#detailed-quote')} onclick={closeQuote}>Add company, delivery and customization details <Icon size={16}/></a>
</dialog>
