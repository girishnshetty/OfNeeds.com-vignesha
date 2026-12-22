<script lang="ts">
 import {onMount} from 'svelte';
 import {resolve} from '$app/paths';
 import {compare,compareMessage} from '$lib/compare';
 import {quote} from '$lib/quote';
 import {productSelections} from '$lib/data/products';
 import Icon from './Icon.svelte';
 let dialog=$state<HTMLDialogElement>();let open=$state(false);let feedback=$state('');
 const products=$derived(productSelections.filter(product=>$compare.includes(product.id)));
 onMount(()=>compare.load());
 function addToEnquiry(){quote.load();for(const product of products)if(!$quote.some(item=>item.id===product.id))quote.add(product.id,1);feedback='Products added to your enquiry. Existing quantities have been kept.';}
 function close(){dialog?.close();open=false;}
</script>
<div class="sr-only" role="status">{$compareMessage}</div>
{#if products.length}<aside class="compare-tray" aria-label="Product comparison shortlist"><span><strong>{products.length} / 3</strong> to compare</span><button class="button button-small" type="button" onclick={()=>{open=true;dialog?.showModal();}}>Compare products <Icon size={15}/></button><button class="icon-button" type="button" aria-label="Clear comparison" onclick={()=>{compare.clear();close();}}><Icon name="close" size={17}/></button></aside>{/if}
<dialog class="compare-dialog" bind:this={dialog} onclose={()=>open=false} aria-labelledby="compare-heading">
 <div class="compare-dialog-heading"><div><p class="eyebrow">Choose with confidence</p><h2 id="compare-heading">A closer look.</h2></div><button class="icon-button" type="button" aria-label="Close product comparison" onclick={close}><Icon name="close"/></button></div>
 {#if open&&products.length}
 <!-- svelte-ignore a11y_no_noninteractive_tabindex (Make the horizontal comparison table keyboard scrollable.) -->
 <div class="compare-table-wrap" tabindex="0" role="region" aria-label="Product comparison, scroll horizontally on small screens"><table class="compare-table"><caption class="sr-only">Compare selected corporate gift products</caption><thead><tr><th scope="col">Selection</th>{#each products as product (product.id)}<th scope="col"><a href={resolve(product.href as `/${string}`)} onclick={close}>{product.name}</a><button class="text-button" type="button" aria-label={'Remove '+product.name+' from comparison'} onclick={()=>{compare.toggle(product.id);if(products.length===0)close();}}>Remove</button></th>{/each}</tr></thead><tbody><tr><th scope="row">Category</th>{#each products as product (product.id)}<td>{product.category}</td>{/each}</tr><tr><th scope="row">Price</th>{#each products as product (product.id)}<td>{product.priceVerified&&product.price!==null?'₹'+product.price.toLocaleString('en-IN')+' / kit':'Quoted to your brief'}</td>{/each}</tr><tr><th scope="row">What to expect</th>{#each products as product (product.id)}<td>{product.description}</td>{/each}</tr><tr><th scope="row">Included products</th>{#each products as product (product.id)}<td>{product.inclusions?.join(', ')||'Select models and quantities with our team'}</td>{/each}</tr><tr><th scope="row">Minimum quantity</th>{#each products as product (product.id)}<td>{product.moq??'Confirm in quotation'}</td>{/each}</tr><tr><th scope="row">Branding & delivery</th>{#each products as product (product.id)}<td>{product.brandingMethods?.join(', ')||'Artwork, method, lead time and delivery confirmed before production'}</td>{/each}</tr></tbody></table></div><p class="fineprint">Selections are sourcing enquiries. Package prices exclude any extras confirmed in your quotation; availability is subject to confirmation.</p><div class="compare-dialog-actions"><button class="button" type="button" onclick={addToEnquiry}>Add all to enquiry <Icon name="plus" size={16}/></button><a class="text-link" href={resolve('/contact#detailed-quote')} onclick={close}>Review quantities & request quote <Icon size={16}/></a></div><p role="status">{feedback}</p>{/if}
</dialog>
