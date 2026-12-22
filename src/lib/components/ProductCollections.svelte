<script lang="ts">
 import { resolve } from '$app/paths';
 import ProductGrid from './ProductGrid.svelte';
 import { productSelections } from '$lib/data/products';
 import Icon from './Icon.svelte';
 let selected=$state('featured');
 const choices=[{id:'featured',label:'Considered favourites'},{id:'apparel',label:'Corporate apparel'},{id:'essentials',label:'Work essentials'},{id:'kits',label:'Welcome kits'}];
 const items=$derived(productSelections.filter(p=>selected==='featured'?['notebooks','steel-sipper-bottle','backpacks','reusable-tote-bag'].includes(p.id):selected==='apparel'?['t-shirts','jackets','caps'].includes(p.id):selected==='kits'?p.kind==='package':['notebooks','steel-sipper-bottle','backpacks'].includes(p.id)));
</script>
<section class="section gifting-collections" id="collections"><div class="container"><div class="experience-heading heading-split"><div><p class="eyebrow">Useful things. Personal gestures.</p><h2>Thoughtful Gifts.<br/><span>Lasting Impressions.</span></h2></div><a class="text-link" href={resolve('/products')}>Explore all products <Icon size={17}/></a></div><div class="filter-chips collection-filters" role="group" aria-label="Gifting collections">{#each choices as choice (choice.id)}<button type="button" aria-pressed={selected===choice.id} onclick={()=>selected=choice.id}>{choice.label}</button>{/each}</div><div aria-live="polite"><ProductGrid {items}/></div><div class="collection-discover-links"><a href={resolve('/premium-corporate-gifts')}>Executive gifts <Icon size={14}/></a><a href={resolve('/tech-corporate-gifts')}>Technology gifts <Icon size={14}/></a><a href={resolve('/eco-friendly-corporate-gifts')}>Eco-friendly ideas <Icon size={14}/></a><a href={resolve('/custom-gift-sets')}>Customized gift sets <Icon size={14}/></a></div></div></section>
